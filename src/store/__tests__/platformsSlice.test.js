import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createAppStore } from '..';
import { removePlatform, selectSummary, syncAllPlatforms, syncPlatform } from '../platformsSlice';
import { userDataCleared, userDataLoaded } from '../userDataActions';
import { fetchPlatformData } from '../../services/platforms';

vi.mock('../../services/platforms', () => ({ fetchPlatformData: vi.fn() }));

describe('platforms slice', () => {
  beforeEach(() => {
    fetchPlatformData.mockReset();
  });

  it('stores data after a successful sync', async () => {
    fetchPlatformData.mockResolvedValue({ rating: 1500, solved: 120 });
    const store = createAppStore();

    const pending = store.dispatch(syncPlatform({ platformId: 'codeforces', handle: ' alice ' }));
    expect(store.getState().platforms.accounts.codeforces).toMatchObject({ status: 'loading', handle: 'alice' });

    await pending;
    expect(store.getState().platforms.accounts.codeforces).toMatchObject({
      status: 'success',
      data: { rating: 1500, solved: 120 }
    });
  });

  it('keeps the error message when a sync fails', async () => {
    fetchPlatformData.mockImplementation(async () => {
      throw new Error('No Codeforces user named "zz".');
    });
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'codeforces', handle: 'zz' }));
    expect(store.getState().platforms.accounts.codeforces).toMatchObject({
      status: 'error',
      error: 'No Codeforces user named "zz".'
    });
  });

  it('refreshes every connected platform', async () => {
    fetchPlatformData.mockResolvedValue({ rating: null, solved: 10 });
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'leetcode', handle: 'a' }));
    await store.dispatch(syncPlatform({ platformId: 'atcoder', handle: 'b' }));
    fetchPlatformData.mockClear();

    await store.dispatch(syncAllPlatforms());
    expect(fetchPlatformData).toHaveBeenCalledTimes(2);
    expect(store.getState().platforms.syncingAll).toBe(false);
  });

  it('removes a platform', async () => {
    fetchPlatformData.mockResolvedValue({ solved: 1 });
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'github', handle: 'a' }));
    store.dispatch(removePlatform('github'));
    expect(store.getState().platforms.accounts).toEqual({});
  });

  it('loads and clears saved user data', () => {
    const store = createAppStore();
    store.dispatch(
      userDataLoaded({
        userId: 'u1',
        data: { accounts: { atcoder: { handle: 'x', status: 'loading', data: null } }, goals: { targetSolved: 50 } }
      })
    );
    expect(store.getState().platforms.ownerId).toBe('u1');
    expect(store.getState().platforms.accounts.atcoder.status).toBe('idle');
    expect(store.getState().goals.targetSolved).toBe(50);

    store.dispatch(userDataCleared());
    expect(store.getState().platforms.accounts).toEqual({});
  });
});

describe('selectSummary', () => {
  it('adds solved counts and finds the best rating', () => {
    const state = {
      platforms: {
        accounts: {
          codeforces: { data: { rating: 1800, solved: 300 } },
          leetcode: { data: { rating: 2100, solved: 500 } },
          github: { data: { rating: null, solved: null } },
          atcoder: { status: 'error', data: null }
        }
      }
    };
    expect(selectSummary(state)).toEqual({
      totalSolved: 800,
      connectedCount: 3,
      bestRating: { platformId: 'leetcode', rating: 2100 }
    });
  });
});
