'use client';

import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import {
  useTasksQuery,
  useUpdateTaskStatusMutation,
} from '@/features/tasks/task-hooks';
import { STATUS_LABELS, TaskStatus } from '@/features/tasks/task-types';

const COLUMNS: TaskStatus[] = ['TO_DO', 'IN_PROGRESS', 'COMPLETED'];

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
        <h1 className="text-2xl font-semibold tracking-tight">Task Board</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Move tasks across columns using keyboard-accessible status controls.
        </p>
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {isLoading && <p className="text-sm text-[var(--muted)]">Loading board...</p>}

      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-[var(--destructive)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load board tasks.
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const colTasks = data.items.filter((t) => t.status === col);
            return (
              <section
                key={col}
                aria-label={STATUS_LABELS[col]}
                className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <h2 className="font-semibold">{STATUS_LABELS[col]}</h2>
                  <span className="text-xs text-[var(--muted)]">
                    {colTasks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {colTasks.length === 0 ? (
                    <p className="text-xs text-[var(--muted)]">No tasks</p>
                  ) : (
                    colTasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                      >
                        <h3 className="text-sm font-medium">{task.title}</h3>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Due: {task.dueDate}
                        </p>
                        <div className="mt-2">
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
                            className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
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
