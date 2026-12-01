'use client';

import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { TaskFormDialog } from '@/features/tasks/task-form-dialog';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '@/features/tasks/task-hooks';
import {
  STATUS_LABELS,
  TaskFormInput,
  TaskItem,
  TasksQueryParams,
  TaskStatus,
} from '@/features/tasks/task-types';

function TasksContent() {
  const [query, setQuery] = useState<TasksQueryParams>({
    search: '',
    status: '',
    page: 1,
    limit: 10,
    sort: 'createdAt',
    order: 'desc',
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data, isLoading, error } = useTasksQuery(query);
  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation();
  const statusMutation = useUpdateTaskStatusMutation();
  const deleteMutation = useDeleteTaskMutation();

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
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)]"
        >
          New Task
        </button>
      </div>

      <section
        aria-label="Search and filter tasks"
        className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-4"
      >
        <div>
          <label htmlFor="task-search" className="block text-xs font-medium text-[var(--muted)]">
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
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="filter-status" className="block text-xs font-medium text-[var(--muted)]">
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
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
          >
            <option value="">All statuses</option>
            <option value="TO_DO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div>
          <label htmlFor="sort-field" className="block text-xs font-medium text-[var(--muted)]">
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
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
          >
            <option value="createdAt">Created date</option>
            <option value="dueDate">Due date</option>
            <option value="updatedAt">Updated date</option>
            <option value="title">Title</option>
          </select>
        </div>

        <div>
          <label htmlFor="sort-order" className="block text-xs font-medium text-[var(--muted)]">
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
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </section>

      {isLoading && <p className="text-sm text-[var(--muted)]">Loading tasks...</p>}

      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-[var(--destructive)] p-4 text-sm text-[var(--destructive)]"
        >
          Failed to load tasks.
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm text-[var(--muted)]">No tasks found.</p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="space-y-3">
          {data.items.map((task) => (
            <article
              key={task.id}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-medium">{task.title}</h2>
                  <span className="rounded-[var(--radius-sm)] border border-[var(--border)] px-2 py-0.5 text-xs">
                    {STATUS_LABELS[task.status]}
                  </span>
                </div>
                {task.description && (
                  <p className="text-sm text-[var(--muted)]">{task.description}</p>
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
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] px-2 py-1 text-xs"
                >
                  <option value="TO_DO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(task)}
                  className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1 text-xs"
                >
                  Edit
                </button>

                {confirmDeleteId === task.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(task.id)}
                      disabled={deleteMutation.isPending}
                      className="rounded-[var(--radius-sm)] bg-[var(--destructive)] px-2.5 py-1 text-xs text-white"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-[var(--radius-sm)] border border-[var(--border)] px-2 py-1 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(task.id)}
                    className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1 text-xs text-[var(--destructive)]"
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
                className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={data.page >= data.totalPages}
                onClick={() =>
                  setQuery((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))
                }
                className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1 disabled:opacity-50"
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
