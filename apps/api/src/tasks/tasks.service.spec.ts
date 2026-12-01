import { NotFoundException } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from './tasks.service';
import { isValidCalendarDate } from './validators/is-calendar-date.validator';

describe('Tasks unit tests', () => {
  it('validates strict YYYY-MM-DD calendar dates', () => {
    expect(isValidCalendarDate('2026-12-03')).toBe(true);
    expect(isValidCalendarDate('2024-02-29')).toBe(true); // leap year
    expect(isValidCalendarDate('2026-02-29')).toBe(false); // non-leap year
    expect(isValidCalendarDate('2026-02-30')).toBe(false);
    expect(isValidCalendarDate('2026-13-01')).toBe(false);
    expect(isValidCalendarDate('2026-12-03T00:00:00Z')).toBe(false);
  });

  it('throws NotFoundException when atomic updateMany affects 0 rows', async () => {
    const prismaMock = {
      task: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
    } as unknown as PrismaService;
    const svc = new TasksService(prismaMock);

    await expect(
      svc.updateStatus('user-1', 'task-1', { status: TaskStatus.COMPLETED }),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(svc.remove('user-1', 'task-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
