import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import {
  PaginatedTasksResponseDto,
  TaskResponseDto,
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

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTaskDto): Promise<TaskResponseDto> {
    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description ?? '',
        status: dto.status,
        dueDate: parseDateOnlyToUtc(dto.dueDate),
      },
      select: TASK_SELECT,
    });
    return toTaskResponse(task);
  }

  async findAll(userId: string): Promise<PaginatedTasksResponseDto> {
    const page = 1;
    const limit = 20;
    const where = { userId };

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        select: TASK_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit,
        skip: 0,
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
    const updated = await this.prisma.task.updateMany({
      where: { id, userId },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        dueDate: parseDateOnlyToUtc(dto.dueDate),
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
