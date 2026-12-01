'use client';

import { Plus, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { StatusBadge } from '@/components/status-badge';
import { TaskFormDialog } from '@/features/tasks/task-form-dialog';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '@/features/tasks/task-hooks';
import {
  TaskFormInput,
  TaskItem,
  TasksQueryParams,
  TaskStatus,
} from '@/features/tasks/task-types';

const DEFAULT_QUERY: TasksQueryParams = {
  search: '',
  status: '',
  page: 1,
  limit: 10,
  sort: 'createdAt',
  order: 'desc',
};

function TasksContent() {
  const [query, setQuery] = useState<TasksQueryParams>(DEFAULT_QUERY);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data, isLoading, error } = useTasksQuery(query);
  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation();
  const statusMutation = useUpdateTaskStatusMutation();
  const deleteMutation = useDeleteTaskMutation();

  const hasFilters = Boolean(query.search || query.status);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (task: TaskItem) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleSave = async (input: TaskFormInput) => {
    if (editingTask) {
      await updateMutation.mutateAsync({ id: editingTask.id, input });
    } else {
      await createMutation.mutateAsync(input);
    }
    setDialogOpen(false);
    setEditingTask(null);
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[28px]">
            Tasks
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data ? `${data.total} total tasks` : 'Manage your personal tasks'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      <section
        aria-label="Search and filter tasks"
        className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="lg:col-span-2">
          <label
            htmlFor="task-search"
            className="block text-xs font-medium text-[var(--muted)]"
          >
            Search
          </label>
          <input
            id="task-search"
            type="search"
            placeholder="Search title or description..."
            value={query.search ?? ''}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, search: e.target.value, page: 1 }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="block text-xs font-medium text-[var(--muted)]"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={query.status ?? ''}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                status: e.target.value as TaskStatus | '',
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="TO_DO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="sort-field"
            className="block text-xs font-medium text-[var(--muted)]"
          >
            Sort by
          </label>
          <select
            id="sort-field"
            value={query.sort ?? 'createdAt'}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                sort: e.target.value as TasksQueryParams['sort'],
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          >
            <option value="createdAt">Created date</option>
            <option value="dueDate">Due date</option>
            <option value="updatedAt">Updated date</option>
            <option value="title">Title</option>
          </select>
        </div>

        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label
              htmlFor="sort-order"
              className="block text-xs font-medium text-[var(--muted)]"
            >
              Order
            </label>
            <select
              id="sort-order"
              value={query.order ?? 'desc'}
              onChange={(e) =>
                setQuery((prev) => ({
                  ...prev,
                  order: e.target.value as 'asc' | 'desc',
                  page: 1,
                }))
              }
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => setQuery(DEFAULT_QUERY)}
              title="Clear filters"
              aria-label="Clear filters"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] px-3 text-xs font-medium text-[var(--muted)] hover:bg-[var(--workspace)]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            />
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[var(--destructive-soft)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load tasks.
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center shadow-2xs">
          <p className="text-sm font-medium text-[var(--text)]">
            No tasks found.
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {hasFilters
              ? 'Try clearing your search or status filter.'
              : 'Create your first task to get started.'}
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="space-y-3">
          {data.items.map((task) => (
            <article
              key={task.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-semibold text-[var(--text)]">{task.title}</h2>
                  <StatusBadge status={task.status} />
                </div>
                {task.description && (
                  <p className="line-clamp-2 text-sm text-[var(--muted)]">
                    {task.description}
                  </p>
                )}
                <p className="text-xs text-[var(--muted)]">Due: {task.dueDate}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`status-${task.id}`}>
                  Status for {task.title}
                </label>
                <select
                  id={`status-${task.id}`}
                  value={task.status}
                  disabled={statusMutation.isPending}
                  onChange={(e) =>
                    statusMutation.mutate({
                      id: task.id,
                      status: e.target.value as TaskStatus,
                    })
                  }
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium"
                >
                  <option value="TO_DO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(task)}
                  className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:bg-[var(--workspace)]"
                >
                  Edit
                </button>

                {confirmDeleteId === task.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(task.id)}
                      disabled={deleteMutation.isPending}
                      className="h-9 rounded-lg bg-[var(--destructive)] px-3 text-xs font-medium text-white"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-9 rounded-lg border border-[var(--border)] px-2.5 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(task.id)}
                    className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-medium text-[var(--destructive)] hover:bg-[var(--destructive-soft)]"
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}

          <div className="flex items-center justify-between pt-2 text-sm">
            <span className="text-[var(--muted)]">
              Page {data.page} of {Math.max(1, data.totalPages)} ({data.total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() =>
                  setQuery((prev) => ({ ...prev, page: (prev.page ?? 1) - 1 }))
                }
                className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={data.page >= data.totalPages}
                onClick={() =>
                  setQuery((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))
                }
                className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <TaskFormDialog
        open={dialogOpen}
        initialTask={editingTask}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        error={createMutation.error || updateMutation.error}
        onClose={() => {
          setDialogOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}

export default function TasksPage() {
  return <AppShell>{() => <TasksContent />}</AppShell>;
}
