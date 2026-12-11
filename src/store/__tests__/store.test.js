import { describe, expect, it } from 'vitest';
import { createAppStore } from '..';
import { removePlatform, syncPlatform } from '../platformsSlice';
import { entryAdded, entryRemoved } from '../practiceLogSlice';
import { goalsUpdated } from '../goalsSlice';
import { userDataLoaded } from '../userDataActions';
import { mockFetch } from '../../test/mockFetch';

describe('platforms slice', () => {
  it('stores live data after a successful sync', async () => {
    mockFetch([
      ['api.github.com/users/octo/repos', 200, []],
      ['api.github.com/users/octo', 200, { login: 'octo', followers: 5, public_repos: 0 }]
    ]);
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'github', handle: 'octo' }));
    const account = store.getState().platforms.accounts.github;
    expect(account.status).toBe('success');
    expect(account.data.followers).toBe(5);
    store.dispatch(removePlatform('github'));
    expect(store.getState().platforms.accounts).toEqual({});
  });

  it('keeps a friendly error when the user does not exist', async () => {
    mockFetch([['api.github.com', 404, { message: 'Not Found' }]]);
    const store = createAppStore();
    await store.dispatch(syncPlatform({ platformId: 'github', handle: 'nobody' }));
    expect(store.getState().platforms.accounts.github).toMatchObject({
      status: 'error',
      error: 'No GitHub user named "nobody".'
    });
  });

  it('marks a refresh that never finished as an error when data is loaded', () => {
    const store = createAppStore();
    store.dispatch(
      userDataLoaded({ userId: 'u1', data: { accounts: { github: { handle: 'x', status: 'loading' } } } })
    );
    expect(store.getState().platforms.ownerId).toBe('u1');
    expect(store.getState().platforms.accounts.github.status).toBe('error');
  });
});

describe('goals and practice log', () => {
  it('updates goals and adds and removes log entries', () => {
    const store = createAppStore();
    store.dispatch(goalsUpdated({ targetSolved: 800 }));
    store.dispatch(entryAdded({ id: 'a', title: 'Two Sum' }));
    expect(store.getState().goals.targetSolved).toBe(800);
    expect(store.getState().practiceLog.entries).toHaveLength(1);
    store.dispatch(entryRemoved('a'));
    expect(store.getState().practiceLog.entries).toHaveLength(0);
  });
});
