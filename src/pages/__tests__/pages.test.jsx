import React from 'react';
import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders, seedUser } from '../../test/renderWithProviders';
import { mockFetch } from '../../test/mockFetch';
import { logoutUser, registerUser } from '../../services/auth';

const wait = { timeout: 5000 }; // lazy pages and password hashing take a moment
const submit = async (label) =>
  userEvent.click(within(await screen.findByRole('form')).getByRole('button', { name: label }));

describe('routing', () => {
  it('sends logged-out visitors to the login page', async () => {
    renderWithProviders(<AppRoutes />, { route: '/goals' });
    expect(await screen.findByRole('heading', { name: 'Welcome back' }, wait)).toBeInTheDocument();
  });

  it('shows a not-found page for unknown addresses', async () => {
    renderWithProviders(<AppRoutes />, { route: '/nope' });
    expect(await screen.findByText('Page not found', {}, wait)).toBeInTheDocument();
  });
});

describe('login page', () => {
  it('shows errors and focuses the password after a wrong password', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await submit('Log in');
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();

    await registerUser({ name: 'Asha', email: 'asha@test.dev', password: 'secret123' });
    logoutUser();
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.dev');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass1');
    await submit('Log in');
    expect(await screen.findByRole('alert', {}, wait)).toHaveTextContent('Incorrect password');
    expect(screen.getByLabelText('Password')).toHaveFocus();
  });

  it('signs up a new profile and opens the dashboard', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login?mode=register' });
    await userEvent.type(await screen.findByLabelText('Name', {}, wait), 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.dev');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'secret123');
    await submit('Create profile');
    expect(await screen.findByRole('heading', { name: 'Hi, Asha' }, wait)).toBeInTheDocument();
  });

  it('lists saved profiles and removes one after checking its password', async () => {
    await registerUser({ name: 'Ravi', email: 'ravi@test.dev', password: 'secret123' });
    logoutUser();
    renderWithProviders(<AppRoutes />, { route: '/login' });
    expect(await screen.findByRole('heading', { name: 'Choose a profile' }, wait)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Ravi from this device' }));
    await userEvent.type(screen.getByLabelText('Password for Ravi'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Remove profile' }));
    expect(await screen.findByText('Ravi was removed from this device', {}, wait)).toBeInTheDocument();
  });
});

describe('logged-in pages', () => {
  it('connects a platform and shows the API error', async () => {
    await seedUser();
    mockFetch([
      ['codeforces.com/api/user.info', 400, { status: 'FAILED', comment: 'handles: User with handle zz not found' }]
    ]);
    renderWithProviders(<AppRoutes />, { route: '/platforms' });
    const card = await screen.findByRole('region', { name: 'Codeforces' }, wait);
    await userEvent.click(within(card).getByRole('button', { name: 'Connect' }));
    expect(within(card).getByText('Enter a username.')).toBeInTheDocument();
    await userEvent.type(within(card).getByLabelText('Codeforces username'), 'zz');
    await userEvent.click(within(card).getByRole('button', { name: 'Connect' }));
    expect(await screen.findByText('No Codeforces user named "zz".', {}, wait)).toBeInTheDocument();
  });

  it('validates and saves a goal', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/goals' });
    const target = await screen.findByLabelText('Target problems solved', {}, wait);
    await userEvent.clear(target);
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));
    expect(screen.getByText('Enter a whole number between 1 and 20,000.')).toBeInTheDocument();
    await userEvent.type(target, '300');
    await userEvent.click(screen.getByRole('button', { name: 'Save goal' }));
    expect(await screen.findByText('Goal saved')).toBeInTheDocument();
  });

  it('compares two LeetCode users', async () => {
    await seedUser();
    mockFetch([
      ['/lee215/solved', 200, { solvedProblem: 700, easySolved: 300, mediumSolved: 300, hardSolved: 100 }],
      ['/votrubac/solved', 200, { solvedProblem: 900, easySolved: 300, mediumSolved: 400, hardSolved: 200 }],
      ['/contest', 200, { contestRating: 2200, contestAttend: 10, contestParticipation: [] }]
    ]);
    renderWithProviders(<AppRoutes />, { route: '/compare' });
    await userEvent.click(await screen.findByRole('button', { name: 'LeetCode' }, wait));
    await userEvent.type(screen.getByLabelText('Your username'), 'lee215');
    await userEvent.type(screen.getByLabelText("Friend's username"), 'votrubac');
    await userEvent.click(screen.getByRole('button', { name: 'Compare' }));
    const row = (await screen.findByRole('row', { name: /Problems solved/ }, wait)).textContent;
    expect(row).toContain('700');
    expect(row).toContain('900');
  });
});
