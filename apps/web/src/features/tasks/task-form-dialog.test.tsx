import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { TaskFormDialog } from './task-form-dialog';

describe('TaskFormDialog', () => {
  it('disables Completed option and enforces today/future due date on creation', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <TaskFormDialog
        open
        initialTask={null}
        isSubmitting={false}
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    const completedOption = screen.getByRole('option', {
      name: 'Completed',
    }) as HTMLOptionElement;
    expect(completedOption.disabled).toBe(true);
    expect(
      screen.getByText(/tasks can be marked as completed after creation\./i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'New task' },
    });
    fireEvent.change(screen.getByLabelText(/due date/i), {
      target: { value: '2020-01-01' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/due date must be today or a future date\./i),
      ).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('allows marking an existing overdue task as Completed without changing its due date', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <TaskFormDialog
        open
        initialTask={{
          id: 'task-1',
          title: 'Overdue task',
          description: 'Needs completion',
          status: 'TO_DO',
          dueDate: '2020-01-01',
          createdAt: '2020-01-01T00:00:00.000Z',
          updatedAt: '2020-01-01T00:00:00.000Z',
        }}
        isSubmitting={false}
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    const completedOption = screen.getByRole('option', {
      name: 'Completed',
    }) as HTMLOptionElement;
    expect(completedOption.disabled).toBe(false);

    fireEvent.change(screen.getByLabelText(/status/i), {
      target: { value: 'COMPLETED' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'COMPLETED',
          dueDate: '2020-01-01',
        }),
      );
    });
  });
});
