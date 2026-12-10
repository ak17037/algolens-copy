import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { AppRoutes } from '../App';
import { renderWithProviders, seedUser } from '../test/renderWithProviders';

describe('routing', () => {
  it('sends visitors to the login page for protected routes', async () => {
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('opens the profile tab for /settings', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/settings' });
    expect(await screen.findByRole('link', { name: 'Profile' })).toHaveClass('active');
  });

  it('reads the platform id from the URL', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/platforms/leetcode' });
    // this page pulls in the chart library, so its lazy chunk can take a moment to load
    expect(await screen.findByText("LeetCode isn't connected", {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('handles an unknown platform id', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/platforms/topcoder' });
    expect(await screen.findByRole('heading', { name: 'Platform not found' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('shows a 404 page for unknown URLs', async () => {
    renderWithProviders(<AppRoutes />, { route: '/nope' });
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
