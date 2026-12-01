'use client';

import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import {
  useTasksQuery,
  useUpdateTaskStatusMutation,
} from '@/features/tasks/task-hooks';
import { STATUS_LABELS, TaskStatus } from '@/features/tasks/task-types';

const COLUMNS: Array<{ status: TaskStatus; dotClass: string }> = [
  { status: 'TO_DO', dotClass: 'bg-[#64748B]' },
  { status: 'IN_PROGRESS', dotClass: 'bg-[#2563EB]' },
  { status: 'COMPLETED', dotClass: 'bg-[#16A34A]' },
];

function BoardContent() {
  const { data, isLoading, error } = useTasksQuery({ limit: 100 });
  const statusMutation = useUpdateTaskStatusMutation();
  const [announcement, setAnnouncement] = useState('');

  const handleMove = (id: string, title: string, status: TaskStatus) => {
    statusMutation.mutate(
      { id, status },
      {
        onSuccess: () => {
          setAnnouncement(`Moved "${title}" to ${STATUS_LABELS[status]}.`);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[28px]">
          Task Board
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Move tasks across columns using keyboard-accessible status controls.
        </p>
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            />
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[var(--destructive-soft)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load board tasks.
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {COLUMNS.map(({ status: col, dotClass }) => {
            const colTasks = data.items.filter((t) => t.status === col);
            return (
              <section
                key={col}
                aria-label={STATUS_LABELS[col]}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-full ${dotClass}`}
                    />
                    <h2 className="font-semibold text-[var(--text)]">
                      {STATUS_LABELS[col]}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[var(--workspace)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {colTasks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[var(--muted)]">
                      No tasks in {STATUS_LABELS[col]}
                    </p>
                  ) : (
                    colTasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--workspace)] p-3.5"
                      >
                        <h3 className="text-sm font-semibold text-[var(--text)]">
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">
                            {task.description}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-[var(--muted)]">
                          Due: {task.dueDate}
                        </p>
                        <div className="mt-3">
                          <label
                            htmlFor={`board-status-${task.id}`}
                            className="sr-only"
                          >
                            Move {task.title}
                          </label>
                          <select
                            id={`board-status-${task.id}`}
                            value={task.status}
                            disabled={statusMutation.isPending}
                            onChange={(e) =>
                              handleMove(
                                task.id,
                                task.title,
                                e.target.value as TaskStatus,
                              )
                            }
                            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium"
                          >
                            <option value="TO_DO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                          </select>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BoardPage() {
  return <AppShell>{() => <BoardContent />}</AppShell>;
}
