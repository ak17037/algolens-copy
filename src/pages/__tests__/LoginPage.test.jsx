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

  it('shows a message for a wrong password', async () => {
    registerUser({ name: 'Asha', email: 'asha@test.dev', password: 'secret123' });
    logoutUser();
    renderWithProviders(<AppRoutes />, { route: '/login' });

    await userEvent.type(await screen.findByLabelText('Email'), 'asha@test.dev');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass1');
    await userEvent.click(await submitButton('Log in'));

    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect password');
  });

  it('registers a new account and opens the dashboard', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login?mode=register' });

    await userEvent.type(await screen.findByLabelText('Name'), 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.dev');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('heading', { name: 'Hi, Asha' })).toBeInTheDocument();
  });

  it('logs in with the demo account', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.click(await screen.findByRole('button', { name: 'Use the demo account' }));
    expect(await screen.findByRole('heading', { name: 'Hi, Demo' })).toBeInTheDocument();
  });
});
