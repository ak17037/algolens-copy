import { describe, it, expect } from 'vitest';
import { createAppStore } from '..';
import { entryAdded, entryRemoved, entryUpdated, selectVisibleEntries } from '../practiceLogSlice';
import { userDataCleared, userDataLoaded } from '../userDataActions';

const entry = (title, date, difficulty = 'Medium', platform = 'Codeforces') => ({
  title,
  date,
  difficulty,
  platform,
  url: '',
  notes: ''
});

describe('practice log slice', () => {
  it('adds entries with an id, updates and removes them', () => {
    const store = createAppStore();
    store.dispatch(entryAdded(entry('Two Sum', '2026-12-01')));
    const [added] = store.getState().practiceLog.entries;
    expect(added.id).toBeTruthy();

    store.dispatch(entryUpdated({ ...added, title: 'Three Sum' }));
    expect(store.getState().practiceLog.entries[0].title).toBe('Three Sum');

    store.dispatch(entryRemoved(added.id));
    expect(store.getState().practiceLog.entries).toEqual([]);
  });

  it('searches, filters and sorts', () => {
    const store = createAppStore();
    store.dispatch(entryAdded(entry('Two Sum', '2026-12-01', 'Easy', 'LeetCode')));
    store.dispatch(entryAdded(entry('Segment tree', '2026-12-05', 'Hard')));
    store.dispatch(entryAdded(entry('Binary search', '2026-12-03')));
    const state = store.getState();

    const titles = (filters) => selectVisibleEntries(state, filters).map((e) => e.title);
    expect(titles({ sort: 'newest' })).toEqual(['Segment tree', 'Binary search', 'Two Sum']);
    expect(titles({ sort: 'hardest' })[0]).toBe('Segment tree');
    expect(titles({ platform: 'LeetCode' })).toEqual(['Two Sum']);
    expect(titles({ search: 'SEARCH' })).toEqual(['Binary search']);
  });

  it('loads each user’s saved log and clears it on logout', () => {
    const store = createAppStore();
    store.dispatch(userDataLoaded({ userId: 'u1', data: { practiceLog: [{ ...entry('A', '2026-12-01'), id: 'x' }] } }));
    expect(store.getState().practiceLog.entries).toHaveLength(1);
    store.dispatch(userDataCleared());
    expect(store.getState().practiceLog.entries).toEqual([]);
  });
});
