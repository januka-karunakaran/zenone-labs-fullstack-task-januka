import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryProvider } from '@/lib/query-provider';
import TasksPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/tasks',
}));

vi.mock('@/features/auth/auth-hooks', () => ({
  useCurrentUser: () => ({
    data: {
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'USER',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    isLoading: false,
  }),
  useLogoutMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/features/tasks/task-hooks', () => ({
  useTasksQuery: () => ({
    data: { items: [], page: 1, limit: 10, total: 0, totalPages: 0 },
    isLoading: false,
    error: null,
  }),
  useCreateTaskMutation: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useUpdateTaskMutation: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useUpdateTaskStatusMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteTaskMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

describe('TasksPage', () => {
  it('renders search/filter controls and empty state', () => {
    render(
      <QueryProvider>
        <TasksPage />
      </QueryProvider>,
    );
    expect(screen.getByRole('heading', { name: /^tasks$/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^search$/i)).toBeInTheDocument();
    expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
  });
});
