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

const runDbTests = Boolean(process.env.TEST_DATABASE_URL);
const describeDb = runDbTests ? describe : describe.skip;

describeDb('Task CRUD & Ownership Isolation (HTTP + PostgreSQL)', () => {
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
      userId: loginRes.body.id as string,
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

  it('rejects unauthenticated requests to /tasks endpoints with 401', async () => {
    await request(app.getHttpServer()).get('/tasks').expect(401);
    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .send({})
      .expect(401);
  });

  it('performs full CRUD, validates dates/UUIDs/unknown fields, and blocks cross-user IDOR', async () => {
    const userA = await registerAndLogin('owner-a');
    const userB = await registerAndLogin('other-b');

    // Reject client-supplied userId, invalid date, whitespace-only title
    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Injected owner',
        description: '',
        status: 'TO_DO',
        dueDate: '2026-12-03',
        userId: userB.userId,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Invalid calendar date',
        description: '',
        status: 'TO_DO',
        dueDate: '2026-02-30',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: '   ',
        description: '',
        status: 'TO_DO',
        dueDate: '2026-12-03',
      })
      .expect(400);

    // Create task as User A
    const createRes = await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: '  Prepare assessment  ',
        description: 'Review API tests',
        status: 'TO_DO',
        dueDate: '2026-12-03',
      })
      .expect(201);

    const taskId = createRes.body.id as string;
    expect(createRes.body).toMatchObject({
      title: 'Prepare assessment',
      description: 'Review API tests',
      status: 'TO_DO',
      dueDate: '2026-12-03',
    });
    expect(createRes.body.userId).toBeUndefined();

    // Invalid UUID -> 400
    await request(app.getHttpServer())
      .get('/tasks/not-a-uuid')
      .set('Cookie', userA.cookie)
      .expect(400);

    // User A can read & list own task
    await request(app.getHttpServer())
      .get(`/tasks/${taskId}`)
      .set('Cookie', userA.cookie)
      .expect(200);

    const listA = await request(app.getHttpServer())
      .get('/tasks')
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(listA.body.total).toBe(1);
    expect(listA.body.items[0].id).toBe(taskId);

    // User B list isolation
    const listB = await request(app.getHttpServer())
      .get('/tasks')
      .set('Cookie', userB.cookie)
      .expect(200);
    expect(listB.body.total).toBe(0);
    expect(listB.body.items).toEqual([]);

    // User B IDOR attempts -> 404 (read, update, status patch, delete)
    await request(app.getHttpServer())
      .get(`/tasks/${taskId}`)
      .set('Cookie', userB.cookie)
      .expect(404);

    await request(app.getHttpServer())
      .put(`/tasks/${taskId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf)
      .send({
        title: 'Tampered',
        description: 'Tampered',
        status: 'COMPLETED',
        dueDate: '2026-12-10',
      })
      .expect(404);

    await request(app.getHttpServer())
      .patch(`/tasks/${taskId}/status`)
      .set('Origin', ORIGIN)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf)
      .send({ status: 'COMPLETED' })
      .expect(404);

    await request(app.getHttpServer())
      .delete(`/tasks/${taskId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userB.cookie)
      .set('X-CSRF-Token', userB.csrf)
      .expect(404);

    // Verify User A's task is unchanged after User B's IDOR attempts
    const afterIdor = await request(app.getHttpServer())
      .get(`/tasks/${taskId}`)
      .set('Cookie', userA.cookie)
      .expect(200);
    expect(afterIdor.body.title).toBe('Prepare assessment');
    expect(afterIdor.body.status).toBe('TO_DO');

    // User A updates task & status
    const putRes = await request(app.getHttpServer())
      .put(`/tasks/${taskId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Updated assessment',
        description: 'Updated description',
        status: 'IN_PROGRESS',
        dueDate: '2026-12-05',
      })
      .expect(200);
    expect(putRes.body).toMatchObject({
      title: 'Updated assessment',
      status: 'IN_PROGRESS',
      dueDate: '2026-12-05',
    });

    const patchRes = await request(app.getHttpServer())
      .patch(`/tasks/${taskId}/status`)
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({ status: 'COMPLETED' })
      .expect(200);
    expect(patchRes.body.status).toBe('COMPLETED');

    // User A deletes task -> 204, then GET -> 404
    await request(app.getHttpServer())
      .delete(`/tasks/${taskId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/tasks/${taskId}`)
      .set('Cookie', userA.cookie)
      .expect(404);
  });

  it('enforces creation status and due date business rules while preserving overdue task editing', async () => {
    const userA = await registerAndLogin('rules-a');
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const yesterday = new Date(new Date(`${today}T00:00:00.000Z`).getTime() - 86_400_000)
      .toISOString()
      .slice(0, 10);
    const twoDaysAgo = new Date(new Date(`${today}T00:00:00.000Z`).getTime() - 2 * 86_400_000)
      .toISOString()
      .slice(0, 10);

    // Reject COMPLETED on POST /tasks
    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Cannot start completed',
        description: '',
        status: 'COMPLETED',
        dueDate: today,
      })
      .expect(400);

    // Reject past dueDate on POST /tasks
    await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Cannot start in the past',
        description: '',
        status: 'TO_DO',
        dueDate: yesterday,
      })
      .expect(400);

    // Create valid task with today's date, then backdate in DB to simulate an overdue task
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Overdue candidate',
        description: 'Initial',
        status: 'IN_PROGRESS',
        dueDate: today,
      })
      .expect(201);

    const overdueId = (created.body as { id: string }).id;
    await prisma.task.update({
      where: { id: overdueId },
      data: { dueDate: new Date(`${yesterday}T00:00:00.000Z`) },
    });

    // Retain unchanged past dueDate while marking COMPLETED -> 200
    await request(app.getHttpServer())
      .put(`/tasks/${overdueId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Overdue candidate updated',
        description: 'Completed',
        status: 'COMPLETED',
        dueDate: yesterday,
      })
      .expect(200);

    // Changing dueDate to a different past date -> 400
    await request(app.getHttpServer())
      .put(`/tasks/${overdueId}`)
      .set('Origin', ORIGIN)
      .set('Cookie', userA.cookie)
      .set('X-CSRF-Token', userA.csrf)
      .send({
        title: 'Overdue candidate updated',
        description: 'Completed',
        status: 'COMPLETED',
        dueDate: twoDaysAgo,
      })
      .expect(400);
  });
});
