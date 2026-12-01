import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryProvider } from '@/lib/query-provider';
import DashboardPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/dashboard',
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
  useTaskStatsQuery: () => ({
    data: {
      total: 4,
      toDo: 2,
      inProgress: 1,
      completed: 1,
      overdue: 1,
      completionPercentage: 25,
    },
    isLoading: false,
    error: null,
  }),
  useTasksQuery: () => ({
    data: { items: [], page: 1, limit: 5, total: 0, totalPages: 0 },
    isLoading: false,
    error: null,
  }),
}));

describe('DashboardPage', () => {
  it('renders user-scoped task statistics', () => {
    render(
      <QueryProvider>
        <DashboardPage />
      </QueryProvider>,
    );
    expect(
      screen.getByRole('heading', { name: /^dashboard$/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
  });
});
