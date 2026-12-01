import {
  BadRequestException,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import {
  FieldError,
  GlobalHttpExceptionFilter,
} from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';
import { SessionService } from '../src/auth/session.service';

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('Authentication & Security (HTTP + PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let sessionService: SessionService;
  const createdEmails: string[] = [];
  const ORIGIN = 'http://localhost:3000';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: (errors) => {
          const fieldErrors: FieldError[] = errors.flatMap((err) => {
            const constraints = err.constraints
              ? Object.values(err.constraints)
              : ['Invalid value'];
            return constraints.map((msg) => ({
              field: err.property,
              message: msg,
            }));
          });
          return new BadRequestException({
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
            fieldErrors,
          });
        },
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
    sessionService = app.get(SessionService);
  });

  afterAll(async () => {
    if (prisma && createdEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdEmails } },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('rejects registration with missing/disallowed Origin (403) and unknown fields like role (400)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Bad Origin',
        email: `bad-origin-${randomUUID()}@taskflow.test`,
        password: 'valid-long-password-1234',
      })
      .expect(403);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', 'https://evil.example.com')
      .send({
        name: 'Evil Origin',
        email: `evil-origin-${randomUUID()}@taskflow.test`,
        password: 'valid-long-password-1234',
      })
      .expect(403);

    const roleRes = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Privilege Escalation',
        email: `priv-${randomUUID()}@taskflow.test`,
        password: 'valid-long-password-1234',
        role: 'ADMIN',
      })
      .expect(400);
    expect(roleRes.body.code).toBe('VALIDATION_ERROR');
  });

  it('registers USER, handles duplicate and concurrent duplicate (409), and never returns passwordHash', async () => {
    const email = `reg-${randomUUID()}@taskflow.test`;
    createdEmails.push(email);

    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: '  Alice Tester  ',
        email: `  ${email.toUpperCase()}  `,
        password: 'secure-password-1234',
      })
      .expect(201);

    expect(res.body).toMatchObject({
      email,
      name: 'Alice Tester',
      role: 'USER',
    });
    expect(res.body.passwordHash).toBeUndefined();
    expect(res.body.password).toBeUndefined();

    // Sequential duplicate
    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Alice Duplicate',
        email,
        password: 'secure-password-1234',
      })
      .expect(409);

    // Concurrent duplicate
    const concurrentEmail = `conc-${randomUUID()}@taskflow.test`;
    createdEmails.push(concurrentEmail);
    const [r1, r2] = await Promise.all([
      request(app.getHttpServer())
        .post('/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: 'Concurrent A',
          email: concurrentEmail,
          password: 'secure-password-1234',
        }),
      request(app.getHttpServer())
        .post('/auth/register')
        .set('Origin', ORIGIN)
        .send({
          name: 'Concurrent B',
          email: concurrentEmail,
          password: 'secure-password-1234',
        }),
    ]);
    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('logs in, issues HttpOnly cookie, enforces CSRF/Origin on logout, and blocks replayed/expired sessions', async () => {
    const email = `auth-${randomUUID()}@taskflow.test`;
    const password = 'secure-password-1234';
    createdEmails.push(email);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: 'Auth User', email, password })
      .expect(201);

    // Wrong password & unknown email return generic 401
    const wrongPass = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', ORIGIN)
      .send({ email, password: 'wrong-password-1234' })
      .expect(401);
    const unknownEmail = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', ORIGIN)
      .send({ email: `missing-${randomUUID()}@taskflow.test`, password })
      .expect(401);
    expect(wrongPass.body.message).toBe(unknownEmail.body.message);

    // Successful login
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', ORIGIN)
      .send({ email, password })
      .expect(200);

    const setCookie = loginRes.headers['set-cookie'] as unknown as string[];
    expect(Array.isArray(setCookie)).toBe(true);
    const sessionCookie = setCookie.find((c) =>
      c.startsWith('taskflow_session='),
    );
    expect(sessionCookie).toBeTruthy();
    expect(sessionCookie).toContain('HttpOnly');
    expect(sessionCookie).toContain('SameSite=Lax');
    expect(sessionCookie).toContain('Path=/');

    const cookiePair = sessionCookie!.split(';')[0];

    // Unauthenticated /auth/me -> 401
    await request(app.getHttpServer()).get('/auth/me').expect(401);
    // Forged session -> 401
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', 'taskflow_session=forged-invalid-token-1234567890')
      .expect(401);

    // Valid /auth/me
    const meRes = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookiePair)
      .expect(200);
    expect(meRes.body).toMatchObject({ email, role: 'USER' });

    // Fetch CSRF token
    const csrfRes = await request(app.getHttpServer())
      .get('/auth/csrf')
      .set('Cookie', cookiePair)
      .expect(200);
    const csrfToken = csrfRes.body.csrfToken as string;
    expect(typeof csrfToken).toBe('string');

    // Logout without CSRF -> 403
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', ORIGIN)
      .set('Cookie', cookiePair)
      .expect(403);

    // Logout with CSRF -> 204
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', ORIGIN)
      .set('Cookie', cookiePair)
      .set('X-CSRF-Token', csrfToken)
      .expect(204);

    // Replay revoked session -> 401
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookiePair)
      .expect(401);

    // Expired session -> 401
    const userRecord = await prisma.user.findUniqueOrThrow({ where: { email } });
    const expiredSession = await sessionService.createSession(userRecord.id);
    await prisma.session.update({
      where: { id: expiredSession.sessionId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', `taskflow_session=${expiredSession.rawToken}`)
      .expect(401);
  });

  it('enforces rate limiting (429) on repeated login attempts', async () => {
    const email = `ratelimit-${randomUUID()}@taskflow.test`;
    let got429 = false;
    for (let i = 0; i < 12; i++) {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .set('Origin', ORIGIN)
        .send({ email, password: 'wrong-password-1234' });
      if (res.status === 429) {
        got429 = true;
        break;
      }
    }
    expect(got429).toBe(true);
  });
});
