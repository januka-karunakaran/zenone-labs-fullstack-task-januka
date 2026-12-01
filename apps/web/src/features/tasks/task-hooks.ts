'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import {
  PaginatedTasks,
  TaskFormInput,
  TaskItem,
  TasksQueryParams,
  TaskStats,
  TaskStatus,
} from './task-types';

export const TASKS_QUERY_KEY = ['tasks'] as const;
export const TASK_STATS_QUERY_KEY = ['tasks', 'stats'] as const;

function buildTasksQueryString(params: TasksQueryParams): string {
  const sp = new URLSearchParams();
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.status) sp.set('status', params.status);
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.sort) sp.set('sort', params.sort);
  if (params.order) sp.set('order', params.order);
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export function useTasksQuery(params: TasksQueryParams, enabled = true) {
  return useQuery<PaginatedTasks>({
    queryKey: [...TASKS_QUERY_KEY, params],
    queryFn: () =>
      apiRequest<PaginatedTasks>(`/tasks${buildTasksQueryString(params)}`),
    enabled,
  });
}

export function useTaskStatsQuery(enabled = true) {
  return useQuery<TaskStats>({
    queryKey: TASK_STATS_QUERY_KEY,
    queryFn: () => apiRequest<TaskStats>('/tasks/stats'),
    enabled,
  });
}

export function useCreateTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskFormInput) =>
      apiRequest<TaskItem>('/tasks', {
        method: 'POST',
        body: input,
        requiresCsrf: true,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: TASK_STATS_QUERY_KEY });
    },
  });
}

export function useUpdateTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TaskFormInput }) =>
      apiRequest<TaskItem>(`/tasks/${id}`, {
        method: 'PUT',
        body: input,
        requiresCsrf: true,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: TASK_STATS_QUERY_KEY });
    },
  });
}

export function useUpdateTaskStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      apiRequest<TaskItem>(`/tasks/${id}/status`, {
        method: 'PATCH',
        body: { status },
        requiresCsrf: true,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: TASK_STATS_QUERY_KEY });
    },
  });
}

export function useDeleteTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/tasks/${id}`, {
        method: 'DELETE',
        requiresCsrf: true,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: TASK_STATS_QUERY_KEY });
    },
  });
}
