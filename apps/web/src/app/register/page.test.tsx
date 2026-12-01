import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryProvider } from '@/lib/query-provider';
import RegisterPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('RegisterPage', () => {
  it('renders accessible registration form', () => {
    render(
      <QueryProvider>
        <RegisterPage />
      </QueryProvider>,
    );
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /create account/i }),
    ).toBeInTheDocument();
  });
});
