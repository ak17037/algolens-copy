import React from 'react';
import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders, seedUser } from '../../test/renderWithProviders';
import { mockFetch } from '../../test/mockFetch';

const wait = { timeout: 5000 }; // lazy pages take a moment to load

describe('pages', () => {
  it('sends logged-out visitors to the login page', async () => {
    renderWithProviders(<AppRoutes />, { route: '/goals' });
    expect(await screen.findByRole('heading', { name: 'Welcome back' }, wait)).toBeInTheDocument();
  });

  it('shows validation errors on the login form', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    const form = await screen.findByRole('form', { name: 'Log in form' }, wait);
    await userEvent.click(within(form).getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  });

  it('greets a logged-in user on the dashboard', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    expect(await screen.findByRole('heading', { name: /, Test$/ }, wait)).toBeInTheDocument();
    expect(screen.getByText('Nothing to show yet')).toBeInTheDocument();
  });

  it('checks the username before connecting a platform', async () => {
    mockFetch([]);
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/platforms' });
    await userEvent.click(await screen.findByRole('button', { name: 'Connect' }, wait));
    expect(screen.getByText('Enter a username.')).toBeInTheDocument();
  });

  it('adds a problem to the practice log', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/practice-log' });
    await userEvent.type(await screen.findByLabelText('Problem name', {}, wait), 'Watermelon');
    await userEvent.click(screen.getByRole('button', { name: 'Add to log' }));
    expect(await screen.findByText('Watermelon')).toBeInTheDocument();
    expect(screen.getByText('Problem logged')).toBeInTheDocument();
  });
});
