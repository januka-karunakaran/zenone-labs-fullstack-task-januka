import {
  BadRequestException,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import {
  FieldError,
  GlobalHttpExceptionFilter,
} from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('Security Hardening & Input Safety (T14)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const createdEmails: string[] = [];
  const ORIGIN = 'http://localhost:3000';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(helmet());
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

  it('sets Helmet security headers and safely parameterizes SQL-like and HTML inputs', async () => {
    const email = `sec-${randomUUID()}@taskflow.test`;
    const password = 'secure-password-1234';
    createdEmails.push(email);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: 'Security Tester', email, password })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', ORIGIN)
      .send({ email, password })
      .expect(200);

    expect(loginRes.headers['x-content-type-options']).toBe('nosniff');

    const cookiePair = (loginRes.headers['set-cookie'] as unknown as string[])
      .find((c) => c.startsWith('taskflow_session='))!
      .split(';')[0];

    const csrfRes = await request(app.getHttpServer())
      .get('/auth/csrf')
      .set('Cookie', cookiePair)
      .expect(200);

    const sqlLikeTitle = "'; DROP TABLE tasks; --";
    const htmlDesc = '<script>alert("xss")</script>';

    const createRes = await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', cookiePair)
      .set('X-CSRF-Token', csrfRes.body.csrfToken)
      .send({
        title: sqlLikeTitle,
        description: htmlDesc,
        status: 'TO_DO',
        dueDate: '2026-12-03',
      })
      .expect(201);

    expect(createRes.body.title).toBe(sqlLikeTitle);
    expect(createRes.body.description).toBe(htmlDesc);
  });
});
