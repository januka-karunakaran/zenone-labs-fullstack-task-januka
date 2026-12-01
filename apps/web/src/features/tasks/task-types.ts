import { z } from 'zod';

export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTasks {
  items: TaskItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TaskStats {
  total: number;
  toDo: number;
  inProgress: number;
  completed: number;
  overdue: number;
  completionPercentage: number;
}

export interface TasksQueryParams {
  search?: string;
  status?: TaskStatus | '';
  page?: number;
  limit?: number;
  sort?: 'dueDate' | 'createdAt' | 'updatedAt' | 'title';
  order?: 'asc' | 'desc';
}

export const taskFormSchema = z.object({
  title: z
    .string()
    .transform((v) => v.trim())
    .pipe(
      z
        .string()
        .min(1, 'Title is required')
        .max(150, 'Title must be at most 150 characters'),
    ),
  description: z
    .string()
    .max(2000, 'Description must be at most 2000 characters'),
  status: z.enum(['TO_DO', 'IN_PROGRESS', 'COMPLETED']),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'),
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TO_DO: 'To Do',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};
