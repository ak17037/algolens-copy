import { expect, test } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { openPage } from '../../test/renderWithProviders';
import { mockFetch } from '../../test/mockFetch';
import { registerUser } from '../../services/auth';

// This user is used in the tests that need a login
const asha = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

test('you cannot open the goals page without login', async () => {
  openPage('/goals');
  expect(await screen.findByText('Welcome back')).toBeInTheDocument();
});

test('login shows an error when the form is empty', async () => {
  openPage('/login');
  await screen.findByText('Welcome back');
  // There are two "Log in" buttons: the first is the tab, the second sends the form
  const buttons = screen.getAllByText('Log in');
  await userEvent.click(buttons[1]);
  expect(screen.getByText('Enter your email.')).toBeInTheDocument();
});

test('sign up opens the dashboard', async () => {
  openPage('/login?mode=register');
  await userEvent.type(await screen.findByLabelText('Name'), 'Asha');
  await userEvent.type(screen.getByLabelText('Email'), 'asha@test.com');
  await userEvent.type(screen.getByLabelText('Password'), 'secret123');
  await userEvent.type(screen.getByLabelText('Confirm password'), 'secret123');
  await userEvent.click(screen.getByText('Create profile'));
  expect(await screen.findByText('Hi, Asha')).toBeInTheDocument();
});

test('connecting a wrong username shows an error', async () => {
  await registerUser(asha);
  mockFetch([{ url: 'user.info', status: 400, body: { status: 'FAILED', comment: 'User abc not found' } }]);
  openPage('/platforms');
  await userEvent.type(await screen.findByLabelText('Codeforces username'), 'abc');
  const buttons = screen.getAllByText('Connect');
  await userEvent.click(buttons[0]); // Codeforces is the first card
  expect(await screen.findByText('No Codeforces user named "abc".')).toBeInTheDocument();
});

test('compare shows the solved problems of two users', async () => {
  await registerUser(asha);
  mockFetch([
    { url: '/asha/solved', status: 200, body: { solvedProblem: 700 } },
    { url: '/ravi/solved', status: 200, body: { solvedProblem: 900 } },
    { url: '/contest', status: 200, body: {} }
  ]);
  openPage('/compare?site=leetcode&you=asha&friend=ravi');
  expect(await screen.findByText('700')).toBeInTheDocument();
  expect(screen.getByText('900')).toBeInTheDocument();
});
