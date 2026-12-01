import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role, TaskStatus } from '@prisma/client';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('PostgreSQL & Prisma Integration (Isolated Test DB)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma && createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('executes a real SELECT 1 query and reports ready on GET /health/ready', async () => {
    const rows = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
    expect(rows[0]?.ok).toBe(1);

    const res = await request(app.getHttpServer())
      .get('/health/ready')
      .expect(200);
    expect(res.body).toMatchObject({
      status: 'ready',
      checks: { database: 'ok' },
    });
  });

  it('performs isolated User, Session, and Task CRUD with date-only persistence', async () => {
    const uniqueEmail = `int-${randomUUID()}@taskflow.test`;
    const user = await prisma.user.create({
      data: {
        email: uniqueEmail,
        name: 'Integration Test User',
        passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$placeholder$hash',
        role: Role.USER,
      },
    });
    createdUserIds.push(user.id);

    const tokenHash = createHash('sha256')
      .update(randomBytes(32))
      .digest('hex');
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    expect(session.revokedAt).toBeNull();

    // Create task with strict UTC midnight date-only value
    const createdTask = await prisma.task.create({
      data: {
        userId: user.id,
        title: 'Verify Neon persistence',
        description: 'Isolated DB CRUD test',
        status: TaskStatus.TO_DO,
        dueDate: new Date('2026-12-03T00:00:00.000Z'),
      },
    });
    expect(createdTask.dueDate.toISOString().slice(0, 10)).toBe('2026-12-03');

    // Read (owner-scoped)
    const fetched = await prisma.task.findFirst({
      where: { id: createdTask.id, userId: user.id },
    });
    expect(fetched?.title).toBe('Verify Neon persistence');

    // Update (owner-scoped atomic updateMany)
    const updated = await prisma.task.updateMany({
      where: { id: createdTask.id, userId: user.id },
      data: {
        status: TaskStatus.IN_PROGRESS,
        title: 'Verify Neon persistence updated',
      },
    });
    expect(updated.count).toBe(1);

    const afterUpdate = await prisma.task.findFirst({
      where: { id: createdTask.id, userId: user.id },
    });
    expect(afterUpdate?.status).toBe(TaskStatus.IN_PROGRESS);
    expect(afterUpdate?.title).toBe('Verify Neon persistence updated');
    expect(afterUpdate?.dueDate.toISOString().slice(0, 10)).toBe('2026-12-03');

    // Delete (owner-scoped atomic deleteMany)
    const deleted = await prisma.task.deleteMany({
      where: { id: createdTask.id, userId: user.id },
    });
    expect(deleted.count).toBe(1);

    const afterDelete = await prisma.task.findUnique({
      where: { id: createdTask.id },
    });
    expect(afterDelete).toBeNull();
  });

  it('enforces unique email constraint on User', async () => {
    const email = `dup-${randomUUID()}@taskflow.test`;
    const user = await prisma.user.create({
      data: {
        email,
        name: 'First User',
        passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$placeholder$hash',
      },
    });
    createdUserIds.push(user.id);

    await expect(
      prisma.user.create({
        data: {
          email,
          name: 'Duplicate User',
          passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$placeholder$hash',
        },
      }),
    ).rejects.toThrow();
  });
});
