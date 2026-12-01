import { fireEvent, render, screen } from '@testing-library/react';
import HomePage from './page';

describe('HomePage', () => {
  it('renders the hero headline and primary CTAs', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /less chaos\.\s*more progress\./i }),
    ).toBeInTheDocument();

    const getStartedLinks = screen.getAllByRole('link', {
      name: /get started/i,
    });
    expect(getStartedLinks[0]).toHaveAttribute('href', '/register');

    const signInLinks = screen.getAllByRole('link', { name: /sign in/i });
    expect(signInLinks[0]).toHaveAttribute('href', '/login');
  });

  it('renders section navigation links and product preview', () => {
    render(<HomePage />);
    const featuresLinks = screen.getAllByRole('link', { name: /^features$/i });
    expect(featuresLinks[0]).toHaveAttribute('href', '#features');

    const howItWorksLinks = screen.getAllByRole('link', {
      name: /^how it works$/i,
    });
    expect(howItWorksLinks[0]).toHaveAttribute('href', '#how-it-works');

    expect(screen.getByText(/sample preview/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /everything you need to stay organized\./i,
      }),
    ).toBeInTheDocument();
  });

  it('toggles the mobile navigation menu', () => {
    render(<HomePage />);
    const toggle = screen.getByRole('button', {
      name: /toggle navigation menu/i,
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('navigation', { name: /mobile navigation/i }),
    ).toBeInTheDocument();
  });
});
