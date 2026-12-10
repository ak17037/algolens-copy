import { describe, expect, it, vi } from 'vitest';
import { createAppStore } from '..';
import { removePlatform, selectSummary, syncPlatform } from '../platformsSlice';
import { entryAdded, entryRemoved, selectVisibleEntries } from '../practiceLogSlice';
import { goalsUpdated } from '../goalsSlice';
import { userDataCleared, userDataLoaded } from '../userDataActions';
import { fetchPlatformData } from '../../services/platforms';

vi.mock('../../services/platforms', () => ({ fetchPlatformData: vi.fn() })); // no real API calls

describe('platforms slice', () => {
  it('goes loading → success and computes the summary', async () => {
    fetchPlatformData.mockResolvedValue({ rating: 1500, solved: 40 });
    const store = createAppStore();
    const pending = store.dispatch(syncPlatform({ platformId: 'codeforces', handle: ' tourist ' }));
    expect(store.getState().platforms.accounts.codeforces).toMatchObject({ handle: 'tourist', status: 'loading' });
    await pending;
    expect(store.getState().platforms.accounts.codeforces.status).toBe('success');
    expect(selectSummary(store.getState())).toEqual({
      connectedCount: 1,
      totalSolved: 40,
      bestRating: { platformId: 'codeforces', rating: 1500 }
    });
    store.dispatch(removePlatform('codeforces'));
    expect(store.getState().platforms.accounts).toEqual({});
  });

  it('stores the error message when a request fails', async () => {
    fetchPlatformData.mockRejectedValue(new Error('No Codeforces user named "zz".'));
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'codeforces', handle: 'zz' }));
    expect(store.getState().platforms.accounts.codeforces).toMatchObject({
      status: 'error',
      error: 'No Codeforces user named "zz".'
    });
  });
});

describe('practice log and goals', () => {
  it('adds, filters, sorts and removes entries', () => {
    const store = createAppStore();
    store.dispatch(
      entryAdded({ title: 'Two Sum', platform: 'LeetCode', difficulty: 'Easy', date: '2026-12-01', notes: '' })
    );
    store.dispatch(
      entryAdded({
        title: 'Segment tree',
        platform: 'Codeforces',
        difficulty: 'Hard',
        date: '2026-12-05',
        notes: 'lazy'
      })
    );
    const visible = (filters) =>
      selectVisibleEntries(store.getState(), { search: '', platform: 'all', sort: 'newest', ...filters }).map(
        (e) => e.title
      );
    expect(visible()).toEqual(['Segment tree', 'Two Sum']);
    expect(visible({ search: 'LAZY' })).toEqual(['Segment tree']);
    expect(visible({ platform: 'LeetCode' })).toEqual(['Two Sum']);
    store.dispatch(entryRemoved(store.getState().practiceLog.entries[0].id));
    expect(visible()).toEqual(['Segment tree']);
  });

  it('loads saved data after login and clears it on logout', () => {
    const store = createAppStore();
    store.dispatch(userDataLoaded({ userId: 'u1', data: { goals: { targetSolved: 50 }, practiceLog: [{ id: '1' }] } }));
    store.dispatch(goalsUpdated({ weeklyTarget: 3 }));
    expect(store.getState().goals).toEqual({ targetSolved: 50, weeklyTarget: 3, deadline: '' });
    expect(store.getState().platforms.ownerId).toBe('u1');
    store.dispatch(userDataCleared());
    expect(store.getState().practiceLog.entries).toEqual([]);
    expect(store.getState().goals.targetSolved).toBe(500);
  });
});
