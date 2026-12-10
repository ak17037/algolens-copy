import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders } from '../../test/renderWithProviders';
import { registerUser, logoutUser } from '../../services/auth';

// The form's own submit button (the "Log in / Sign up" switch above it has a "Log in" button too)
const submitButton = async (name) => within(await screen.findByRole('form')).getByRole('button', { name });

describe('LoginPage', () => {
  it('shows inline errors and focuses the first invalid field', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.click(await submitButton('Log in'));

    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('lists saved profiles and logs in with just the password', async () => {
    await registerUser({ name: 'Asha Rao', email: 'asha@test.dev', password: 'secret123' });
    logoutUser();
    renderWithProviders(<AppRoutes />, { route: '/login' });

    expect(await screen.findByRole('heading', { name: 'Choose a profile' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Asha Rao/ }));
    expect(screen.getByRole('heading', { name: 'Welcome back, Asha' })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass1');
    await userEvent.click(await submitButton('Log in'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect password');

    await userEvent.clear(screen.getByLabelText('Password'));
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.click(await submitButton('Log in'));
    expect(await screen.findByRole('heading', { name: 'Hi, Asha' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('removes a profile from the chooser after checking its password', async () => {
    await registerUser({ name: 'Asha Rao', email: 'asha@test.dev', password: 'secret123' });
    await registerUser({ name: 'Ravi', email: 'ravi@test.dev', password: 'secret123' });
    logoutUser();
    renderWithProviders(<AppRoutes />, { route: '/login' });

    await userEvent.click(await screen.findByRole('button', { name: 'Remove Ravi from this device' }));
    await userEvent.type(screen.getByLabelText('Password for Ravi'), 'nope1234');
    await userEvent.click(screen.getByRole('button', { name: 'Remove profile' }));
    expect(await screen.findByText(/Incorrect password/)).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Password for Ravi'));
    await userEvent.type(screen.getByLabelText('Password for Ravi'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Remove profile' }));
    expect(await screen.findByText('Ravi was removed from this device')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Ravi/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Asha Rao/ })).toBeInTheDocument();
  });

  it('registers a new account and opens the dashboard', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login?mode=register' });

    await userEvent.type(await screen.findByLabelText('Name'), 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.dev');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(await screen.findByRole('heading', { name: 'Hi, Asha' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('logs in with the demo account', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.click(await screen.findByRole('button', { name: 'Use the demo account' }));
    expect(await screen.findByRole('heading', { name: 'Hi, Demo' }, { timeout: 5000 })).toBeInTheDocument();
  });
});
