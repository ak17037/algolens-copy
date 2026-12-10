import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { renderWithProviders, seedUser } from '../../test/renderWithProviders';
import { fetchPlatformData } from '../../services/platforms';

vi.mock('../../services/platforms', () => ({ fetchPlatformData: vi.fn() }));

// Look the card up again after each action: it remounts when the saved username changes
const codeforcesCard = async () => (await screen.findByRole('heading', { name: 'Codeforces' })).closest('section');

describe('PlatformsPage', () => {
  it('validates the username before fetching', async () => {
    await seedUser();
    renderWithProviders(<AppRoutes />, { route: '/platforms' });
    const card = await codeforcesCard();

    await userEvent.click(within(card).getByRole('button', { name: 'Connect' }));
    expect(within(card).getByText('Enter a username.')).toBeInTheDocument();
    expect(fetchPlatformData).not.toHaveBeenCalled();
  });

  it('shows the API error and retries', async () => {
    await seedUser();
    fetchPlatformData.mockImplementationOnce(async () => {
      throw new Error('Codeforces is rate limiting requests.');
    });
    fetchPlatformData.mockResolvedValueOnce({
      handle: 'tourist',
      rating: 3400,
      solved: 3000,
      rank: 'legendary grandmaster'
    });

    renderWithProviders(<AppRoutes />, { route: '/platforms' });
    const card = await codeforcesCard();
    await userEvent.type(within(card).getByLabelText('Codeforces username'), 'tourist');
    await userEvent.click(within(card).getByRole('button', { name: 'Connect' }));

    const failedCard = await codeforcesCard();
    expect(await within(failedCard).findByRole('alert')).toHaveTextContent('rate limiting');

    await userEvent.click(within(failedCard).getByRole('button', { name: 'Retry' }));
    const connectedCard = await codeforcesCard();
    expect(await within(connectedCard).findByText('Connected')).toBeInTheDocument();
    expect(within(connectedCard).getByText('3,400')).toBeInTheDocument();
  });
});
