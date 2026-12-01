import { Injectable } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listUsers(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          _count: { select: { tasks: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: safeLimit,
        skip,
      }),
      this.prisma.user.count(),
    ]);

    return {
      items: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        taskCount: u._count.tasks,
        createdAt: u.createdAt,
      })),
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
    };
  }

  async getSystemStats() {
    const [totalUsers, groupedTasks] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.task.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    let toDo = 0;
    let inProgress = 0;
    let completed = 0;

    for (const row of groupedTasks) {
      if (row.status === TaskStatus.TO_DO) toDo = row._count._all;
      if (row.status === TaskStatus.IN_PROGRESS) inProgress = row._count._all;
      if (row.status === TaskStatus.COMPLETED) completed = row._count._all;
    }

    return {
      totalUsers,
      totalTasks: toDo + inProgress + completed,
      toDo,
      inProgress,
      completed,
    };
  }
}
