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
  test('shows errors when the form is empty', async () => {
    openPage('/login');
    await screen.findByText('Welcome back');
    await clickLogin();
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  });

  test('shows an error when the password is wrong', async () => {
    openPage('/login');
    await screen.findByText('Welcome back');
    await registerUser(asha);
    logoutUser();
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong123');
    await clickLogin();
    expect(await screen.findByText('Incorrect password. Try again.')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveFocus();
  });

  test('sign up opens the dashboard', async () => {
    openPage('/login?mode=register');
    await userEvent.type(await screen.findByLabelText('Name'), 'Asha');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@test.com');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'secret123');
    await userEvent.click(screen.getByText('Create profile'));
    expect(await screen.findByText('Nothing to show yet')).toBeInTheDocument();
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
});

describe('pages after login', () => {
  // Log in before every test
  beforeEach(async () => {
    await registerUser(asha);
  });

  test('dashboard says hello to the user', async () => {
    openPage('/dashboard');
    // The text can be Good morning, Good afternoon or Good evening
    expect(await screen.findByText(/Good .*, Asha/)).toBeInTheDocument();
  });

  test('platforms page shows an error when the username is empty', async () => {
    openPage('/platforms');
    await userEvent.click(await screen.findByText('Connect'));
    expect(screen.getByText('Enter a username.')).toBeInTheDocument();
  });

  test('platforms page shows an error when the user is not found', async () => {
    mockFetch([{ url: 'user.info', status: 400, body: { status: 'FAILED', comment: 'User abc not found' } }]);
    openPage('/platforms');
    await userEvent.type(await screen.findByLabelText('Username'), 'abc');
    await userEvent.click(screen.getByText('Connect'));
    expect(await screen.findByText(/No Codeforces user named "abc"/)).toBeInTheDocument();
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

  test('practice log page adds a problem', async () => {
    openPage('/practice-log');
    await userEvent.type(await screen.findByLabelText('Problem name'), 'Watermelon');
    await userEvent.click(screen.getByText('Add to log'));
    expect(await screen.findByText('Watermelon')).toBeInTheDocument();
    expect(screen.getByText('Problem logged')).toBeInTheDocument();
  });

  test('settings page shows an error when the current password is wrong', async () => {
    openPage('/settings');
    await userEvent.type(await screen.findByLabelText('Current password'), 'wrong123');
    await userEvent.type(screen.getByLabelText('New password'), 'newpass123');
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'newpass123');
    await userEvent.click(screen.getByText('Update password'));
    expect(await screen.findByText('Current password is incorrect.')).toBeInTheDocument();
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
