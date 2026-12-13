import { beforeEach, describe, expect, test } from 'vitest';
import { createAppStore } from '..';
import { removePlatform, selectSummary, syncPlatform } from '../platformsSlice';
import { entryAdded, entryRemoved, selectVisibleEntries } from '../practiceLogSlice';
import { goalsUpdated } from '../goalsSlice';
import { userDataCleared, userDataLoaded } from '../userDataActions';
import { mockFetch } from '../../test/mockFetch';

// Make a new empty store before every test
let store;
beforeEach(() => {
  store = createAppStore();
});

describe('platforms', () => {
  // Fake LeetCode answers
  const solved = { url: '/solved', status: 200, body: { solvedProblem: 40 } };
  const contest = { url: '/contest', status: 200, body: { contestRating: 1500 } };

  test('shows loading first and then success', async () => {
    mockFetch([solved, contest]);
    const request = store.dispatch(syncPlatform({ platformId: 'leetcode', handle: 'asha' }));
    expect(store.getState().platforms.accounts.leetcode.status).toBe('loading');
    await request;
    expect(store.getState().platforms.accounts.leetcode.status).toBe('success');
  });

  test('adds up the solved problems and finds the best rating', async () => {
    mockFetch([solved, contest]);
    await store.dispatch(syncPlatform({ platformId: 'leetcode', handle: 'asha' }));
    const summary = selectSummary(store.getState());
    expect(summary.connectedCount).toBe(1);
    expect(summary.totalSolved).toBe(40);
    expect(summary.bestRating).toEqual({ platformId: 'leetcode', rating: 1500 });
  });

  test('saves the error message when the user is not found', async () => {
    mockFetch([{ url: 'api.github.com', status: 404, body: {} }]);
    await store.dispatch(syncPlatform({ platformId: 'github', handle: 'abc' }));
    const account = store.getState().platforms.accounts.github;
    expect(account.status).toBe('error');
    expect(account.error).toBe('No GitHub user named "abc".');
  });

  test('removes a platform', async () => {
    mockFetch([solved, contest]);
    await store.dispatch(syncPlatform({ platformId: 'leetcode', handle: 'asha' }));
    store.dispatch(removePlatform('leetcode'));
    expect(store.getState().platforms.accounts).toEqual({});
  });
});

describe('practice log', () => {
  const twoSum = { title: 'Two Sum', platform: 'LeetCode', difficulty: 'Easy', date: '2026-12-01', notes: '' };
  const tree = { title: 'Tree', platform: 'Codeforces', difficulty: 'Hard', date: '2026-12-05', notes: 'try again' };

  // Add both problems before every test
  beforeEach(() => {
    store.dispatch(entryAdded(twoSum));
    store.dispatch(entryAdded(tree));
  });

  test('shows the newest problem first', () => {
    const list = selectVisibleEntries(store.getState(), { search: '', platform: 'all', sort: 'newest' });
    expect(list.length).toBe(2);
    expect(list[0].title).toBe('Tree');
    expect(list[1].title).toBe('Two Sum');
  });

  test('searches by name', () => {
    const list = selectVisibleEntries(store.getState(), { search: 'two', platform: 'all', sort: 'newest' });
    expect(list.length).toBe(1);
    expect(list[0].title).toBe('Two Sum');
  });

  test('searches in the notes', () => {
    const list = selectVisibleEntries(store.getState(), { search: 'TRY', platform: 'all', sort: 'newest' });
    expect(list.length).toBe(1);
    expect(list[0].title).toBe('Tree');
  });

  test('shows only one platform', () => {
    const list = selectVisibleEntries(store.getState(), { search: '', platform: 'LeetCode', sort: 'newest' });
    expect(list.length).toBe(1);
    expect(list[0].title).toBe('Two Sum');
  });

  test('removes a problem', () => {
    const first = store.getState().practiceLog.entries[0];
    store.dispatch(entryRemoved(first.id));
    const entries = store.getState().practiceLog.entries;
    expect(entries.length).toBe(1);
    expect(entries[0].title).toBe('Tree');
  });
});

describe('goals and user data', () => {
  const savedData = { goals: { targetSolved: 50 }, practiceLog: [{ id: '1' }] };

  test('changes the weekly goal', () => {
    store.dispatch(goalsUpdated({ weeklyTarget: 3 }));
    expect(store.getState().goals.weeklyTarget).toBe(3);
  });

  test('loads the saved data after login', () => {
    store.dispatch(userDataLoaded({ userId: 'u1', data: savedData }));
    expect(store.getState().platforms.ownerId).toBe('u1');
    expect(store.getState().goals.targetSolved).toBe(50);
    expect(store.getState().practiceLog.entries.length).toBe(1);
  });

  test('clears the data after logout', () => {
    store.dispatch(userDataLoaded({ userId: 'u1', data: savedData }));
    store.dispatch(userDataCleared());
    expect(store.getState().goals.targetSolved).toBe(500);
    expect(store.getState().practiceLog.entries).toEqual([]);
  });
});
