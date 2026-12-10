import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders, seedUser } from '../../test/renderWithProviders';
import { fetchUpcomingContests } from '../../services/codeforcesPublic';

vi.mock('../../services/codeforcesPublic', () => ({
  fetchUpcomingContests: vi.fn(),
  fetchProblemset: vi.fn(async () => [])
}));

const WAIT = { timeout: 5000 }; // first load of a lazy page

describe('ContestsPage', () => {
  beforeEach(() => {
    fetchUpcomingContests.mockReset();
  });

  it('shows an error with Retry, then the contests', async () => {
    await seedUser();
    fetchUpcomingContests.mockImplementationOnce(async () => {
      throw new Error('Could not reach the server.');
    });
    fetchUpcomingContests.mockResolvedValueOnce([
      { id: 1, name: 'Codeforces Round 9 (Div. 3)', startTime: Date.now() + 3600000, durationMinutes: 135, url: '#' }
    ]);
    renderWithProviders(<AppRoutes />, { route: '/contests' });

    expect(await screen.findByRole('alert', {}, WAIT)).toHaveTextContent('Could not reach the server.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Codeforces Round 9 (Div. 3)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Div. 1' }));
    expect(screen.getByText('No contests of this type are scheduled yet.')).toBeInTheDocument();
  });
});

describe('PracticeLogPage', () => {
  it('validates, adds, edits and deletes an entry', async () => {
    await seedUser();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderWithProviders(<AppRoutes />, { route: '/practice-log' });

    const addButton = await screen.findByRole('button', { name: 'Add to log' }, WAIT);
    await userEvent.click(addButton);
    expect(screen.getByText('Enter the problem name.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Problem name'), 'Two Sum');
    await userEvent.selectOptions(screen.getByLabelText('Difficulty'), 'Easy');
    await userEvent.click(addButton);

    const list = screen.getByRole('list');
    expect(within(list).getByText('Two Sum')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Edit Two Sum' }));
    const name = screen.getByLabelText('Problem name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Three Sum');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(within(list).getByText('Three Sum')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Delete Three Sum' }));
    expect(screen.getByText('Your log is empty')).toBeInTheDocument();
  });
});

describe('ComparePage', () => {
  it('asks for two different usernames', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/compare' });

    await userEvent.type(await screen.findByLabelText('Your username', {}, WAIT), 'tourist');
    await userEvent.type(screen.getByLabelText("Friend's username"), 'TOURIST');
    await userEvent.click(screen.getByRole('button', { name: 'Compare' }));
    expect(screen.getByText('Enter a different username to compare with.')).toBeInTheDocument();
  });
});

describe('RecommendPage', () => {
  it('suggests connecting Codeforces when it is missing', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/recommend' });
    expect(await screen.findByText('Connect Codeforces for personal suggestions', {}, WAIT)).toBeInTheDocument();
    expect(await screen.findByText('No problems match')).toBeInTheDocument();
  });
});
