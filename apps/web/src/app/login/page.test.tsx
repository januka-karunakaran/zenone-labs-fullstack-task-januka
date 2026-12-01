import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryProvider } from '@/lib/query-provider';
import LoginPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe('LoginPage', () => {
  it('renders accessible email and password inputs and submit button', () => {
    render(
      <QueryProvider>
        <LoginPage />
      </QueryProvider>,
    );
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });
});
