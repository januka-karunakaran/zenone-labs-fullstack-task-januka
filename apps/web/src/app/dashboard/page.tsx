'use client';

import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { useTaskStatsQuery } from '@/features/tasks/task-hooks';

function DashboardContent({ userName }: { userName: string }) {
  const { data: stats, isLoading, error } = useTaskStatsQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Task overview for {userName}
          </p>
        </div>
        <Link
          href="/tasks"
          className="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)]"
        >
          Manage Tasks
        </Link>
      </div>

      {isLoading && (
        <p className="text-sm text-[var(--muted)]">Loading statistics...</p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-[var(--destructive)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load task statistics.
        </div>
      )}

      {stats && (
        <section aria-label="Task statistics" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total', value: stats.total },
            { label: 'To Do', value: stats.toDo },
            { label: 'In Progress', value: stats.inProgress },
            { label: 'Completed', value: stats.completed },
            { label: 'Overdue', value: stats.overdue },
            { label: 'Completion', value: `${stats.completionPercentage}%` },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <p className="text-xs font-medium text-[var(--muted)]">
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-semibold">{card.value}</p>
            </div>
          ))}
        </section>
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
