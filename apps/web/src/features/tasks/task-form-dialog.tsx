'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ApiClientError } from '@/lib/api-client';
import {
  TaskFormInput,
  taskFormSchema,
  TaskItem,
} from './task-types';

const APP_TIMEZONE = 'Asia/Colombo';

function getTodayInAppTimezone(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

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
  const [todayDate, setTodayDate] = useState<string>(() =>
    getTodayInAppTimezone(),
  );
  const isCreating = !initialTask;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initialTask?.title ?? '',
      description: initialTask?.description ?? '',
      status: initialTask?.status ?? 'TO_DO',
      dueDate: initialTask?.dueDate ?? todayDate,
    },
  });

  useEffect(() => {
    if (open) {
      const currentToday = getTodayInAppTimezone();
      setTodayDate(currentToday);
      reset({
        title: initialTask?.title ?? '',
        description: initialTask?.description ?? '',
        status: initialTask?.status ?? 'TO_DO',
        dueDate: initialTask?.dueDate ?? currentToday,
      });
    }
  }, [open, initialTask, reset]);

  if (!open) return null;

  const handleValidatedSubmit = async (data: TaskFormInput) => {
    const currentToday = getTodayInAppTimezone();
    setTodayDate(currentToday);

    if (isCreating && data.status === 'COMPLETED') {
      setError('status', {
        type: 'manual',
        message: 'A new task cannot be created with Completed status.',
      });
      return;
    }

    const dueDateChanged = !initialTask || data.dueDate !== initialTask.dueDate;
    if (dueDateChanged && data.dueDate < currentToday) {
      setError('dueDate', {
        type: 'manual',
        message: 'Due date must be today or a future date.',
      });
      return;
    }

    await onSubmit(data);
  };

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

        <form onSubmit={handleSubmit(handleValidatedSubmit)} className="mt-4 space-y-4" noValidate>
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
                <option value="COMPLETED" disabled={isCreating}>
                  Completed
                </option>
              </select>
              {isCreating && (
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Tasks can be marked as completed after creation.
                </p>
              )}
              {errors.status && (
                <p className="mt-1 text-xs text-[var(--destructive)]">
                  {errors.status.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium">
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                min={isCreating ? todayDate : undefined}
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
