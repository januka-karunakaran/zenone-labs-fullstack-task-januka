import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('Health & Foundation (HTTP)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ||
      'postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow_test?schema=public';
    process.env.APP_ORIGIN = 'http://localhost:3000';
    process.env.APP_TIMEZONE = 'Asia/Colombo';
    process.env.CSRF_SECRET = 'test-csrf-secret-value-at-least-32-chars';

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

  it('GET /health/ready returns 200 readiness', async () => {
    const res = await request(app.getHttpServer())
      .get('/health/ready')
      .expect(200);
    expect(res.body).toMatchObject({
      status: 'ready',
      service: 'taskflow-api',
    });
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
});
