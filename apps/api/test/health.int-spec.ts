import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role, TaskStatus } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Health & Foundation (HTTP)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /health returns 200 liveness without /api prefix', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      service: 'taskflow-api',
    });
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('GET /health/ready returns 200 when database is reachable or 503 when unavailable', async () => {
    const res = await request(app.getHttpServer()).get('/health/ready');
    if (process.env.TEST_DATABASE_URL) {
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        status: 'ready',
        service: 'taskflow-api',
        checks: { database: 'ok' },
      });
    } else {
      expect([200, 503]).toContain(res.status);
    }
  });

  it('returns structured 404 JSON error with requestId', async () => {
    const res = await request(app.getHttpServer())
      .get('/does-not-exist')
      .expect(404);
    expect(res.body).toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
    });
    expect(typeof res.body.requestId).toBe('string');
  });

  it('never leaks raw database errors from GlobalHttpExceptionFilter', () => {
    const filter = new GlobalHttpExceptionFilter();
    const jsonMock = jest.fn();
    const statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ requestId: 'req-test-1234' }),
        getResponse: () => ({ status: statusMock }),
      }),
    } as never;

    filter.catch(
      new Error('postgresql://secret_user:secret_pass@db.example.com/prod failed'),
      host,
    );

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      requestId: 'req-test-1234',
    });
    const serialized = JSON.stringify(jsonMock.mock.calls[0][0]);
    expect(serialized).not.toContain('secret_user');
    expect(serialized).not.toContain('secret_pass');
  });

  it('supports Prisma User/Task/Session types cleanly', () => {
    expect(Role.USER).toBe('USER');
    expect(TaskStatus.TO_DO).toBe('TO_DO');
    expect(PrismaService).toBeDefined();
  });
});
