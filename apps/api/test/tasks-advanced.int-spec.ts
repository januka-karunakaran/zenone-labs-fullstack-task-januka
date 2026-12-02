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
import { getCalendarDateInTimezone } from '../src/tasks/tasks.service';

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('Task Search, Filters, Pagination & Stats (HTTP + PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const createdEmails: string[] = [];
  const ORIGIN = 'http://localhost:3000';

  async function registerAndLogin(label: string) {
    const email = `${label}-${randomUUID()}@taskflow.test`;
    const password = 'secure-password-1234';
    createdEmails.push(email);

    await request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: `User ${label}`, email, password })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', ORIGIN)
      .send({ email, password })
      .expect(200);

    const setCookie = loginRes.headers['set-cookie'] as unknown as string[];
    const cookiePair = setCookie
      .find((c) => c.startsWith('taskflow_session='))!
      .split(';')[0];

    const csrfRes = await request(app.getHttpServer())
      .get('/auth/csrf')
      .set('Cookie', cookiePair)
      .expect(200);

    return {
      cookie: cookiePair,
      csrf: csrfRes.body.csrfToken as string,
    };
  }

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

  it('supports search, status filter, pagination, sorting, and owner-scoped stats', async () => {
    const userA = await registerAndLogin('adv-a');
    const userB = await registerAndLogin('adv-b');

    // Zero-task stats for User A
    const emptyStats = await request(app.getHttpServer())
      .get('/tasks/stats')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(emptyStats.body).toEqual({
      total: 0,
      toDo: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0,
      completionPercentage: 0,
    });

    const todayUtc = getCalendarDateInTimezone('Asia/Colombo');
    const yesterdayStr = new Date(todayUtc.getTime() - 86_400_000)
      .toISOString()
      .slice(0, 10);
    const todayStr = todayUtc.toISOString().slice(0, 10);
    const tomorrowStr = new Date(todayUtc.getTime() + 86_400_000)
      .toISOString()
      .slice(0, 10);

    const tasksToCreate = [
      {
        title: 'Write unit tests',
        description: 'Cover design tokens and validators',
        status: 'TO_DO',
        dueDate: todayStr, // NOT overdue (due today)
      },
      {
        title: 'Polish README',
        description: 'Document local setup',
        status: 'TO_DO',
        dueDate: tomorrowStr, // future -> NOT overdue
      },
    ];

    const overdueTaskRes = await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Design API contract',
        description: 'Finalize OpenAPI schemas',
        status: 'IN_PROGRESS',
        dueDate: todayStr,
      })
      .expect(201);

    await prisma.task.update({
      where: { id: (overdueTaskRes.body as { id: string }).id },
      data: { dueDate: new Date(`${yesterdayStr}T00:00:00.000Z`) },
    });

    // Seed historical/completed task via POST /tasks + DB backdate so stats & overdue rules are tested without bypassing POST /tasks validation
    const deployTaskRes = await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Deploy database',
        description: 'Run Prisma migrate deploy',
        status: 'TO_DO',
        dueDate: todayStr,
      })
      .expect(201);

    await prisma.task.update({
      where: { id: (deployTaskRes.body as { id: string }).id },
      data: {
        status: 'COMPLETED',
        dueDate: new Date(`${yesterdayStr}T00:00:00.000Z`),
      },
    });

    for (const item of tasksToCreate) {
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Origin', ORIGIN)
        .set('Cookie', userA.cookie)
        .set('X-CSRF-Token', userA.csrf)
        .send(item)
        .expect(201);
    }

    // Create a task for User B to verify search & stats isolation
    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf)
      .send({
        title: 'Design private B task',
        description: 'Should never appear for User A',
        status: 'IN_PROGRESS',
        dueDate: todayStr,
      })
      .expect(201);

    // Case-insensitive search across title & description
    const searchRes = await request(app.getHttpServer())
      .get('/tasks?search=DESIGN')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(searchRes.body.total).toBe(2);
    expect(
      searchRes.body.items.every(
        (t: { title: string }) => t.title !== 'Design private B task',
      ),
    ).toBe(true);

    // Combined search + status filter
    const comboRes = await request(app.getHttpServer())
      .get('/tasks?search=design&status=IN_PROGRESS')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(comboRes.body.total).toBe(1);
    expect(comboRes.body.items[0].title).toBe('Design API contract');

    // Pagination + sorting
    const page1 = await request(app.getHttpServer())
      .get('/tasks?page=1&limit=2&sort=title&order=asc')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(page1.body.page).toBe(1);
    expect(page1.body.limit).toBe(2);
    expect(page1.body.total).toBe(4);
    expect(page1.body.totalPages).toBe(2);
    expect(page1.body.items.map((t: { title: string }) => t.title)).toEqual([
      'Deploy database',
      'Design API contract',
    ]);

    // Invalid query parameters -> 400
    await request(app.getHttpServer())
      .get('/tasks?page=0')
      .set('Cookie', userA.cookie)
      .expect(400);
    await request(app.getHttpServer())
      .get('/tasks?limit=101')
      .set('Cookie', userA.cookie)
      .expect(400);
    await request(app.getHttpServer())
      .get('/tasks?sort=passwordHash')
      .set('Cookie', userA.cookie)
      .expect(400);

    // Dashboard stats for User A
    const statsA = await request(app.getHttpServer())
      .get('/tasks/stats')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(statsA.body).toEqual({
      total: 4,
      toDo: 2,
      inProgress: 1,
      completed: 1,
      overdue: 1,
      completionPercentage: 25,
    });
  });
});
