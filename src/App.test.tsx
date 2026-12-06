import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { resetAllDemoData } from './services/storageService';

describe('MeadowCare Medicine Reminder Prototype', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAllDemoData();
  });

  it('shows validation errors on empty login submission and supports forgot password flow', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /sign in to demo dashboard/i }));
    expect(await screen.findByText(/please enter an email address/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a password/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /forgot password\?/i }));
    expect(screen.getByRole('heading', { name: /reset demo password/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'maya@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /simulate reset email/i }));
    expect(await screen.findByText(/prototype simulation:/i)).toBeInTheDocument();
  });

  it('signs into Maya demo account, marks a dose taken, adds, edits, and deletes with confirmation', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /maya lin/i }));
    fireEvent.click(screen.getByRole('button', { name: /sign in to demo dashboard/i }));

    expect(await screen.findByRole('heading', { name: /maya lin/i })).toBeInTheDocument();
    expect(await screen.findByText(/today’s scheduled medicines/i)).toBeInTheDocument();

    // Add a new reminder
    fireEvent.click(screen.getByRole('button', { name: /add reminder/i }));
    const addDialog = await screen.findByRole('dialog');
    fireEvent.change(within(addDialog).getByLabelText(/medicine name/i), {
      target: { value: 'Sample Evening Herbal Tea' },
    });
    fireEvent.change(within(addDialog).getByLabelText(/^dose/i), {
      target: { value: '1 cup' },
    });
    fireEvent.click(within(addDialog).getByRole('button', { name: /^add reminder$/i }));

    expect(await screen.findByText(/added "sample evening herbal tea"/i)).toBeInTheDocument();

    // Edit an existing reminder
    const editButtons = screen.getAllByRole('button', { name: /^edit$/i });
    fireEvent.click(editButtons[0]);
    const editDialog = await screen.findByRole('dialog');
    fireEvent.change(within(editDialog).getByLabelText(/^dose/i), {
      target: { value: '2 tablets (updated sample)' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText(/updated .* in your schedule/i)).toBeInTheDocument();

    // Mark a pending dose as taken
    const markTakenButtons = screen.getAllByRole('button', { name: /mark taken/i });
    fireEvent.click(markTakenButtons[0]);
    expect(await screen.findByText(/marked .* as taken/i)).toBeInTheDocument();

    // Confirm before deleting
    const deleteButtons = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(deleteButtons[0]);

    const deleteDialog = await screen.findByRole('alertdialog');
    expect(deleteDialog).toBeInTheDocument();
    fireEvent.click(within(deleteDialog).getByRole('button', { name: /yes, delete reminder/i }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText(/deleted .* from your schedule/i)).toBeInTheDocument();
  });

  it('keeps accounts private and displays helpful empty state for starter account', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /jordan rivera/i }));
    fireEvent.click(screen.getByRole('button', { name: /sign in to demo dashboard/i }));

    expect(await screen.findByRole('heading', { name: /jordan rivera/i })).toBeInTheDocument();
    expect(await screen.findByText(/no medicine reminders yet/i)).toBeInTheDocument();

    // Preview in-app due notification
    fireEvent.click(screen.getByRole('button', { name: /preview sample due alert/i }));
    expect(await screen.findByText(/sample pop-up preview/i)).toBeInTheDocument();

    // Create a reminder scheduled for the current minute and verify live pop-up triggers immediately
    const now = new Date();
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;

    fireEvent.click(screen.getByRole('button', { name: /add your first reminder/i }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/medicine name/i), {
      target: { value: 'Sample Live Pop-Up Dose' },
    });
    fireEvent.change(within(dialog).getByLabelText(/^dose/i), {
      target: { value: '1 tablet' },
    });
    fireEvent.change(within(dialog).getByLabelText(/reminder time 1/i), {
      target: { value: currentHHMM },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /^add reminder$/i }));

    expect(await screen.findByText(/time for your medicine/i)).toBeInTheDocument();
  });
});
