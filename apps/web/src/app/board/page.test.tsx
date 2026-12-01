import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryProvider } from '@/lib/query-provider';
import BoardPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/board',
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
    data: { items: [], page: 1, limit: 100, total: 0, totalPages: 0 },
    isLoading: false,
    error: null,
  }),
  useUpdateTaskStatusMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('BoardPage', () => {
  it('renders three accessible status columns', () => {
    render(
      <QueryProvider>
        <BoardPage />
      </QueryProvider>,
    );
    expect(screen.getByRole('heading', { name: /task board/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^to do$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^in progress$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^completed$/i })).toBeInTheDocument();
  });
});
