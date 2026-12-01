import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role } from '@prisma/client';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { SessionService } from '../src/auth/session.service';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('Admin RBAC (HTTP + PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let sessionService: SessionService;
  const createdEmails: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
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

  it('denies USER (403) and allows ADMIN with safe metadata only', async () => {
    const userEmail = `rbac-user-${randomUUID()}@taskflow.test`;
    const adminEmail = `rbac-admin-${randomUUID()}@taskflow.test`;
    createdEmails.push(userEmail, adminEmail);

    const regularUser = await prisma.user.create({
      data: {
        email: userEmail,
        name: 'Regular User',
        passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$placeholder$hash',
        role: Role.USER,
      },
    });

    const adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Admin User',
        passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$placeholder$hash',
        role: Role.ADMIN,
      },
    });

    const userSession = await sessionService.createSession(regularUser.id);
    const adminSession = await sessionService.createSession(adminUser.id);

    await request(app.getHttpServer())
      .get('/admin/users')
      .set('Cookie', `taskflow_session=${userSession.rawToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/admin/stats')
      .set('Cookie', `taskflow_session=${userSession.rawToken}`)
      .expect(403);

    const usersRes = await request(app.getHttpServer())
      .get('/admin/users')
      .set('Cookie', `taskflow_session=${adminSession.rawToken}`)
      .expect(200);
    expect(Array.isArray(usersRes.body.items)).toBe(true);
    expect(usersRes.body.items[0].passwordHash).toBeUndefined();

    const statsRes = await request(app.getHttpServer())
      .get('/admin/stats')
      .set('Cookie', `taskflow_session=${adminSession.rawToken}`)
      .expect(200);
    expect(typeof statsRes.body.totalUsers).toBe('number');
    expect(typeof statsRes.body.totalTasks).toBe('number');
  });
});
