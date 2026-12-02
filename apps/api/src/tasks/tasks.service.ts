import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import {
  PaginatedTasksResponseDto,
  TaskResponseDto,
  TaskStatsResponseDto,
} from './dto/task-response.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export const TASK_SELECT = {
  id: true,
  title: true,
  description: true,
  status: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
} as const;

interface SelectedTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export function toTaskResponse(task: SelectedTask): TaskResponseDto {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    dueDate: task.dueDate.toISOString().slice(0, 10),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function parseDateOnlyToUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export function getCalendarDateInTimezone(
  timeZone: string,
  now: Date = new Date(),
): Date {
  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return parseDateOnlyToUtc(formatted);
}

@Injectable()
export class TasksService {
  private readonly appTimezone: string;

  constructor(
    private readonly prisma: PrismaService,
    configService: ConfigService,
  ) {
    this.appTimezone =
      configService.get<string>('appTimezone') ?? 'Asia/Colombo';
  }

  async create(userId: string, dto: CreateTaskDto): Promise<TaskResponseDto> {
    if (dto.status === TaskStatus.COMPLETED) {
      throw new BadRequestException({
        code: 'INVALID_TASK_STATUS',
        message: 'A new task cannot be created with Completed status.',
      });
    }

    const dueDateUtc = parseDateOnlyToUtc(dto.dueDate);
    const todayUtc = getCalendarDateInTimezone(this.appTimezone);
    if (dueDateUtc.getTime() < todayUtc.getTime()) {
      throw new BadRequestException({
        code: 'INVALID_DUE_DATE',
        message: 'Due date must be today or a future date.',
      });
    }

    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description ?? '',
        status: dto.status,
        dueDate: dueDateUtc,
      },
      select: TASK_SELECT,
    });
    return toTaskResponse(task);
  }

  async findAll(
    userId: string,
    query: ListTasksQueryDto,
  ): Promise<PaginatedTasksResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sort = query.sort ?? 'createdAt';
    const order = query.order ?? 'desc';
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      userId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        select: TASK_SELECT,
        orderBy: [{ [sort]: order }, { id: order }],
        take: limit,
        skip,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      items: items.map(toTaskResponse),
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    };
  }

  async getStats(userId: string): Promise<TaskStatsResponseDto> {
    const todayUtc = getCalendarDateInTimezone(this.appTimezone);

    const [grouped, overdue] = await Promise.all([
      this.prisma.task.groupBy({
        by: ['status'],
        where: { userId },
        _count: { _all: true },
      }),
      this.prisma.task.count({
        where: {
          userId,
          status: { not: TaskStatus.COMPLETED },
          dueDate: { lt: todayUtc },
        },
      }),
    ]);

    let toDo = 0;
    let inProgress = 0;
    let completed = 0;

    for (const row of grouped) {
      if (row.status === TaskStatus.TO_DO) toDo = row._count._all;
      if (row.status === TaskStatus.IN_PROGRESS) inProgress = row._count._all;
      if (row.status === TaskStatus.COMPLETED) completed = row._count._all;
    }

    const total = toDo + inProgress + completed;
    const completionPercentage =
      total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      total,
      toDo,
      inProgress,
      completed,
      overdue,
      completionPercentage,
    };
  }

  async findOne(userId: string, id: string): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
      select: TASK_SELECT,
    });

    if (!task) {
      throw new NotFoundException({
        code: 'TASK_NOT_FOUND',
        message: 'Task not found',
      });
    }

    return toTaskResponse(task);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const existing = await this.findOne(userId, id);
    const dueDateUtc = parseDateOnlyToUtc(dto.dueDate);
    if (dto.dueDate !== existing.dueDate) {
      const todayUtc = getCalendarDateInTimezone(this.appTimezone);
      if (dueDateUtc.getTime() < todayUtc.getTime()) {
        throw new BadRequestException({
          code: 'INVALID_DUE_DATE',
          message: 'Due date must be today or a future date.',
        });
      }
    }

    const updated = await this.prisma.task.updateMany({
      where: { id, userId },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        dueDate: dueDateUtc,
      },
    });

    if (updated.count === 0) {
      throw new NotFoundException({
        code: 'TASK_NOT_FOUND',
        message: 'Task not found',
      });
    }

    return this.findOne(userId, id);
  }

  async updateStatus(
    userId: string,
    id: string,
    dto: UpdateTaskStatusDto,
  ): Promise<TaskResponseDto> {
    const updated = await this.prisma.task.updateMany({
      where: { id, userId },
      data: { status: dto.status },
    });

    if (updated.count === 0) {
      throw new NotFoundException({
        code: 'TASK_NOT_FOUND',
        message: 'Task not found',
      });
    }

    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await this.prisma.task.deleteMany({
      where: { id, userId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException({
        code: 'TASK_NOT_FOUND',
        message: 'Task not found',
      });
    }
  }
}
