import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns liveness status', () => {
    const prismaMock = {
      checkReadiness: jest.fn(),
    } as unknown as PrismaService;
    const controller = new HealthController(prismaMock);
    const res = controller.getLiveness();
    expect(res.status).toBe('ok');
    expect(res.service).toBe('taskflow-api');
    expect(typeof res.timestamp).toBe('string');
  });

  it('returns readiness status when database is healthy', async () => {
    const prismaMock = {
      checkReadiness: jest.fn().mockResolvedValue(true),
    } as unknown as PrismaService;
    const controller = new HealthController(prismaMock);
    const res = await controller.getReadiness();
    expect(res.status).toBe('ready');
    expect(res.checks.database).toBe('ok');
  });

  it('throws ServiceUnavailableException when database check fails', async () => {
    const prismaMock = {
      checkReadiness: jest.fn().mockResolvedValue(false),
    } as unknown as PrismaService;
    const controller = new HealthController(prismaMock);
    await expect(controller.getReadiness()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
