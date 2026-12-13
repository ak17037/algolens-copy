import { beforeEach, describe, expect, test } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { openPage } from '../../test/renderWithProviders';
import { mockFetch } from '../../test/mockFetch';
import { logoutUser, registerUser } from '../../services/auth';

// This user is used in many tests
const asha = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

// There are two "Log in" buttons on the page: the first is the tab, the second sends the form
async function clickLogin() {
  const buttons = screen.getAllByText('Log in');
  await userEvent.click(buttons[1]);
}

describe('opening pages', () => {
  test('goals page sends you to login if you are not logged in', async () => {
    openPage('/goals');
    expect(await screen.findByText('Welcome back')).toBeInTheDocument();
  });

  test('wrong address shows page not found', async () => {
    openPage('/wrong-page');
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });
});

describe('login page', () => {
  test('shows an error when the form is empty', async () => {
    openPage('/login');
    await screen.findByText('Welcome back');
    await clickLogin();
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
  });

  test('shows an error when the password is wrong', async () => {
    openPage('/login');
    await screen.findByText('Welcome back');
    await registerUser(asha);
    logoutUser();
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong123');
    await clickLogin();
    expect(await screen.findByText('Incorrect password. 4 attempts left.')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveFocus();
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

  test('removes a saved profile', async () => {
    await registerUser(asha);
    logoutUser();
    openPage('/login');
    await userEvent.click(await screen.findByLabelText('Remove Asha from this device'));
    await userEvent.type(screen.getByLabelText('Password for Asha'), 'secret123');
    await userEvent.click(screen.getByText('Remove profile'));
    expect(await screen.findByText('Asha was removed from this device')).toBeInTheDocument();
  });

  test('an old profile can log in', async () => {
    const oldUser = { id: 'old1', name: 'Ravi', email: 'ravi@test.com', password: 'oldpass1' };
    localStorage.setItem('algolens_users', JSON.stringify([oldUser]));
    openPage('/login');
    await userEvent.click(await screen.findByText('Ravi'));
    await userEvent.type(await screen.findByLabelText('Password'), 'oldpass1');
    await clickLogin();
    expect(await screen.findByText('Hi, Ravi')).toBeInTheDocument();
  });

  test('demo button shows an error and can be clicked again', async () => {
    // Save a demo user that is blocked for 20 seconds
    const demoUser = { id: 'demo1', name: 'Demo', email: 'demo@algolens.dev', password: 'demo1234' };
    const blocked = { 'demo@algolens.dev': { fails: 0, until: Date.now() + 20000 } };
    localStorage.setItem('algolens_users', JSON.stringify([demoUser]));
    localStorage.setItem('algolens_lockout', JSON.stringify(blocked));
    openPage('/login');
    await userEvent.click(await screen.findByText('Use the demo account'));
    expect(await screen.findByText(/Too many wrong passwords/)).toBeInTheDocument();
    expect(screen.getByText('Use the demo account')).toBeEnabled();
  });
});

describe('pages after login', () => {
  // Log in before every test
  beforeEach(async () => {
    await registerUser(asha);
  });

  test('platforms page shows an error when the username is empty', async () => {
    openPage('/platforms');
    const connectButtons = await screen.findAllByText('Connect');
    await userEvent.click(connectButtons[0]);
    expect(screen.getByText('Enter a username.')).toBeInTheDocument();
  });

  test('platforms page shows an error when the user is not found', async () => {
    mockFetch([{ url: 'user.info', status: 400, body: { status: 'FAILED', comment: 'User abc not found' } }]);
    openPage('/platforms');
    await userEvent.type(await screen.findByLabelText('Codeforces username'), 'abc');
    const connectButtons = screen.getAllByText('Connect');
    await userEvent.click(connectButtons[0]); // Codeforces is the first card
    expect(await screen.findByText('No Codeforces user named "abc".')).toBeInTheDocument();
  });

  test('goals page shows an error when the goal is empty', async () => {
    openPage('/goals');
    await userEvent.clear(await screen.findByLabelText('Target problems solved'));
    await userEvent.click(screen.getByText('Save goal'));
    expect(screen.getByText('Enter a whole number between 1 and 20,000.')).toBeInTheDocument();
  });

  test('goals page saves a new goal', async () => {
    openPage('/goals');
    const input = await screen.findByLabelText('Target problems solved');
    await userEvent.clear(input);
    await userEvent.type(input, '300');
    await userEvent.click(screen.getByText('Save goal'));
    expect(await screen.findByText('Goal saved')).toBeInTheDocument();
  });

  test('compare page shows the solved problems of two users', async () => {
    mockFetch([
      { url: '/asha/solved', status: 200, body: { solvedProblem: 700 } },
      { url: '/ravi/solved', status: 200, body: { solvedProblem: 900 } },
      { url: '/contest', status: 200, body: {} }
    ]);
    openPage('/compare');
    await userEvent.click(await screen.findByRole('button', { name: 'LeetCode' }));
    await userEvent.type(screen.getByLabelText('Your username'), 'asha');
    await userEvent.type(screen.getByLabelText("Friend's username"), 'ravi');
    await userEvent.click(screen.getByRole('button', { name: 'Compare' }));
    const row = await screen.findByRole('row', { name: /Problems solved/ });
    expect(row).toHaveTextContent('700');
    expect(row).toHaveTextContent('900');
  });
});
