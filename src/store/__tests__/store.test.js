import { beforeEach, describe, expect, test } from 'vitest';
import { createAppStore } from '..';
import { removePlatform, syncPlatform } from '../platformsSlice';
import { entryAdded, entryRemoved } from '../practiceLogSlice';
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
    const account = store.getState().platforms.accounts.leetcode;
    expect(account.status).toBe('success');
    expect(account.data.solved).toBe(40);
    expect(account.data.rating).toBe(1500);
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

  test('shows an error if the last refresh did not finish', () => {
    const data = { accounts: { github: { handle: 'asha', status: 'loading' } } };
    store.dispatch(userDataLoaded({ userId: 'u1', data: data }));
    expect(store.getState().platforms.accounts.github.status).toBe('error');
  });
});

describe('practice log', () => {
  test('adds a problem', () => {
    store.dispatch(entryAdded({ id: '1', title: 'Two Sum' }));
    expect(store.getState().practiceLog.entries).toEqual([{ id: '1', title: 'Two Sum' }]);
  });

  test('removes only the chosen problem', () => {
    store.dispatch(entryAdded({ id: '1', title: 'Two Sum' }));
    store.dispatch(entryAdded({ id: '2', title: 'Tree' }));
    store.dispatch(entryRemoved('1'));
    expect(store.getState().practiceLog.entries).toEqual([{ id: '2', title: 'Tree' }]);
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
