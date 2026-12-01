'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { ApiClientError } from '@/lib/api-client';
import {
  TaskFormInput,
  taskFormSchema,
  TaskItem,
} from './task-types';

interface TaskFormDialogProps {
  open: boolean;
  initialTask: TaskItem | null;
  isSubmitting: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (data: TaskFormInput) => Promise<void>;
}

export function TaskFormDialog({
  open,
  initialTask,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: TaskFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initialTask?.title ?? '',
      description: initialTask?.description ?? '',
      status: initialTask?.status ?? 'TO_DO',
      dueDate:
        initialTask?.dueDate ?? new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: initialTask?.title ?? '',
        description: initialTask?.description ?? '',
        status: initialTask?.status ?? 'TO_DO',
        dueDate:
          initialTask?.dueDate ?? new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, initialTask, reset]);

  if (!open) return null;

  const errorMessage =
    error instanceof ApiClientError
      ? error.message
      : error
        ? 'Failed to save task.'
        : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-lg rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-center justify-between">
          <h2 id="task-dialog-title" className="text-lg font-semibold">
            {initialTask ? 'Edit Task' : 'Create Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-[var(--radius-sm)] px-2 py-1 text-sm text-[var(--muted)]"
          >
            Close
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-[var(--radius-sm)] border border-[var(--destructive)] p-3 text-sm text-[var(--destructive)]"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium">
              Title
            </label>
            <input
              id="task-title"
              type="text"
              {...register('title')}
              className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-sm"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-[var(--destructive)]">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-description" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              {...register('description')}
              className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-sm"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-[var(--destructive)]">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-status" className="block text-sm font-medium">
                Status
              </label>
              <select
                id="task-status"
                {...register('status')}
                className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-sm"
              >
                <option value="TO_DO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium">
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                {...register('dueDate')}
                className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2 text-sm"
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-[var(--destructive)]">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)] disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : initialTask ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
