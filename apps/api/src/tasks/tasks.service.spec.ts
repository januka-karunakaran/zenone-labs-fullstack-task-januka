import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { getCalendarDateInTimezone, TasksService } from './tasks.service';
import { isValidCalendarDate } from './validators/is-calendar-date.validator';

describe('Tasks unit tests', () => {
  const configMock = {
    get: (key: string) => (key === 'appTimezone' ? 'Asia/Colombo' : undefined),
  } as ConfigService;

  it('validates strict YYYY-MM-DD calendar dates', () => {
    expect(isValidCalendarDate('2026-12-03')).toBe(true);
    expect(isValidCalendarDate('2024-02-29')).toBe(true);
    expect(isValidCalendarDate('2026-02-29')).toBe(false);
    expect(isValidCalendarDate('2026-02-30')).toBe(false);
    expect(isValidCalendarDate('2026-13-01')).toBe(false);
    expect(isValidCalendarDate('2026-12-03T00:00:00Z')).toBe(false);
  });

  it('computes calendar date in Asia/Colombo across UTC midnight boundary', () => {
    // 2026-12-01T20:00:00Z is 2026-12-02 01:30 in Asia/Colombo (UTC+5:30)
    const dt = new Date('2026-12-01T20:00:00.000Z');
    const colomboDate = getCalendarDateInTimezone('Asia/Colombo', dt);
    expect(colomboDate.toISOString().slice(0, 10)).toBe('2026-12-02');
  });

  it('throws NotFoundException when atomic updateMany/deleteMany affects 0 rows', async () => {
    const prismaMock = {
      task: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
    } as unknown as PrismaService;
    const svc = new TasksService(prismaMock, configMock);

    await expect(
      svc.updateStatus('user-1', 'task-1', { status: TaskStatus.COMPLETED }),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(svc.remove('user-1', 'task-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns zeroed stats without division by zero when user has no tasks', async () => {
    const prismaMock = {
      task: {
        groupBy: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
    } as unknown as PrismaService;
    const svc = new TasksService(prismaMock, configMock);

    await expect(svc.getStats('user-1')).resolves.toEqual({
      total: 0,
      toDo: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0,
      completionPercentage: 0,
    });
  });

  it('rejects creating a task with COMPLETED status', async () => {
    const svc = new TasksService(
      {} as never,
      { get: () => 'Asia/Colombo' } as never,
    );
    const today = getCalendarDateInTimezone('Asia/Colombo')
      .toISOString()
      .slice(0, 10);

    await expect(
      svc.create('user-1', {
        title: 'Done task',
        description: '',
        status: TaskStatus.COMPLETED,
        dueDate: today,
      }),
    ).rejects.toThrow('A new task cannot be created with Completed status.');
  });

  it('rejects creating a task with a past due date', async () => {
    const svc = new TasksService(
      {} as never,
      { get: () => 'Asia/Colombo' } as never,
    );
    const yesterday = new Date(
      getCalendarDateInTimezone('Asia/Colombo').getTime() - 86_400_000,
    )
      .toISOString()
      .slice(0, 10);

    await expect(
      svc.create('user-1', {
        title: 'Past task',
        description: '',
        status: TaskStatus.TO_DO,
        dueDate: yesterday,
      }),
    ).rejects.toThrow('Due date must be today or a future date.');
  });
});
