'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { StatusBadge } from '@/components/status-badge';
import {
  useTasksQuery,
  useTaskStatsQuery,
} from '@/features/tasks/task-hooks';

function DashboardContent({ userName }: { userName: string }) {
  const { data: stats, isLoading, error } = useTaskStatsQuery();
  const { data: recentTasks } = useTasksQuery({
    page: 1,
    limit: 5,
    sort: 'createdAt',
    order: 'desc',
  });

  const statCards = stats
    ? [
        {
          label: 'Total Tasks',
          value: stats.total,
          icon: ListTodo,
          tone: 'bg-[var(--primary-soft)] text-[var(--primary)]',
        },
        {
          label: 'To Do',
          value: stats.toDo,
          icon: Clock,
          tone: 'bg-[var(--todo-bg)] text-[var(--todo-text)]',
        },
        {
          label: 'In Progress',
          value: stats.inProgress,
          icon: TrendingUp,
          tone: 'bg-[var(--progress-bg)] text-[var(--progress-text)]',
        },
        {
          label: 'Completed',
          value: stats.completed,
          icon: CheckCircle2,
          tone: 'bg-[var(--completed-bg)] text-[var(--completed-text)]',
        },
        {
          label: 'Overdue',
          value: stats.overdue,
          icon: AlertTriangle,
          tone: 'bg-[var(--destructive-soft)] text-[var(--destructive)]',
        },
        {
          label: 'Completion',
          value: `${stats.completionPercentage}%`,
          icon: CheckCircle2,
          tone: 'bg-[var(--primary-soft)] text-[var(--primary)]',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[28px]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Welcome back, {userName}. Here is your live task overview.
          </p>
        </div>
        <Link
          href="/tasks"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          Manage Tasks
        </Link>
      </div>

      {isLoading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            />
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[var(--destructive-soft)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load task statistics.
        </div>
      )}

      {stats && (
        <>
          <section
            aria-label="Task statistics"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--muted)]">
                      {card.label}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${card.tone}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-[var(--text)]">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section
              aria-label="Status distribution"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xs"
            >
              <h2 className="text-base font-semibold text-[var(--text)]">
                Status Distribution
              </h2>
              {stats.total === 0 ? (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No tasks yet. Create your first task to see status distribution.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {[
                    {
                      label: 'To Do',
                      count: stats.toDo,
                      barClass: 'bg-[#64748B]',
                    },
                    {
                      label: 'In Progress',
                      count: stats.inProgress,
                      barClass: 'bg-[#2563EB]',
                    },
                    {
                      label: 'Completed',
                      count: stats.completed,
                      barClass: 'bg-[#16A34A]',
                    },
                  ].map((row) => {
                    const pct = Math.round((row.count / stats.total) * 100);
                    return (
                      <div key={row.label}>
                        <div className="flex justify-between text-xs font-medium">
                          <span>{row.label}</span>
                          <span className="text-[var(--muted)]">
                            {row.count} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--workspace)]">
                          <div
                            className={`h-full rounded-full ${row.barClass}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section
              aria-label="Recent tasks"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Recent Tasks
                </h2>
                <Link
                  href="/tasks"
                  className="text-xs font-medium text-[var(--primary)] hover:underline"
                >
                  View all
                </Link>
              </div>
              {!recentTasks || recentTasks.items.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No tasks created yet.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[var(--border)]">
                  {recentTasks.items.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text)]">
                          {task.title}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Due {task.dueDate}
                        </p>
                      </div>
                      <StatusBadge status={task.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      {(user) => <DashboardContent userName={user.name} />}
    </AppShell>
  );
}
