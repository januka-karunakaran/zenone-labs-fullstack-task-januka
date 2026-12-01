import { STATUS_LABELS, TaskStatus } from '@/features/tasks/task-types';

const BADGE_CLASSES: Record<TaskStatus, string> = {
  TO_DO: 'bg-[var(--todo-bg)] text-[var(--todo-text)]',
  IN_PROGRESS: 'bg-[var(--progress-bg)] text-[var(--progress-text)]',
  COMPLETED: 'bg-[var(--completed-bg)] text-[var(--completed-text)]',
};

const DOT_CLASSES: Record<TaskStatus, string> = {
  TO_DO: 'bg-[#64748B]',
  IN_PROGRESS: 'bg-[#2563EB]',
  COMPLETED: 'bg-[#16A34A]',
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[status]}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[status]}`}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
