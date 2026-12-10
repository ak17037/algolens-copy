import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';
import { userDataCleared, userDataLoaded } from './userDataActions';

// Problems the user logged by hand: { id, title, platform, difficulty, url, date, notes }
const practiceLogSlice = createSlice({
  name: 'practiceLog',
  initialState: { entries: [] },
  reducers: {
    entryAdded: {
      reducer: (state, action) => {
        state.entries.push(action.payload);
      },
      prepare: (entry) => ({ payload: { ...entry, id: nanoid() } }) // adds a unique id
    },
    entryRemoved: (state, action) => {
      state.entries = state.entries.filter((e) => e.id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(userDataLoaded, (state, action) => {
        state.entries = action.payload.data?.practiceLog ?? [];
      })
      .addCase(userDataCleared, (state) => {
        state.entries = [];
      });
  }
});

export const { entryAdded, entryRemoved } = practiceLogSlice.actions;
export default practiceLogSlice.reducer;

const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };
const SORTERS = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  hardest: (a, b) => DIFFICULTY_ORDER[b.difficulty] - DIFFICULTY_ORDER[a.difficulty]
};

// Search + platform filter + sort. Memoized: only recalculated when entries or filters change.
export const selectVisibleEntries = createSelector(
  [(state) => state.practiceLog.entries, (_, filters) => filters],
  (entries, { search, platform, sort }) => {
    const query = search.trim().toLowerCase();
    return entries
      .filter((e) => platform === 'all' || e.platform === platform)
      .filter((e) => !query || `${e.title} ${e.notes}`.toLowerCase().includes(query))
      .sort(SORTERS[sort]);
  }
);
