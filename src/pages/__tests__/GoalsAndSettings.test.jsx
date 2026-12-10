import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders, seedUser } from '../../test/renderWithProviders';
import { loginUser } from '../../services/auth';

describe('GoalsPage', () => {
  it('rejects invalid input and saves a valid goal', async () => {
    await seedUser();
    const { store } = renderWithProviders(<AppRoutes />, { route: '/goals' });

    const target = await screen.findByLabelText('Target problems solved');
    await userEvent.clear(target);
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));
    expect(screen.getByLabelText('Target problems solved')).toHaveAttribute('aria-invalid', 'true');

    await userEvent.type(target, '300');
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));
    expect(store.getState().goals.targetSolved).toBe(300);
  });
});

describe('SettingsPage', () => {
  it('changes the password', async () => {
    await seedUser('secret123');
    renderWithProviders(<AppRoutes />, { route: '/settings/security' });

    await userEvent.type(await screen.findByLabelText('Current password'), 'wrongpass1');
    await userEvent.type(screen.getByLabelText('New password'), 'newpass123');
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'newpass123');
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
    expect(screen.getByText(/current password is incorrect/i)).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Current password'));
    await userEvent.type(screen.getByLabelText('Current password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect((await loginUser('test@algolens.dev', 'newpass123')).success).toBe(true);
  });

  it('updates the display name', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/settings/profile' });
    const name = await screen.findByLabelText('Name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Asha Rao');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
  });
});
