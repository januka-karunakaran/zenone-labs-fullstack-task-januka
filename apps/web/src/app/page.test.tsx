import { render, screen } from '@testing-library/react';
import HomePage from './page';

describe('HomePage', () => {
  it('renders the functional shell heading', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /personal task management/i }),
    ).toBeInTheDocument();
  });
});
