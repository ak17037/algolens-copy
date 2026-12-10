import { createSlice, createSelector, nanoid } from '@reduxjs/toolkit';
import { userDataLoaded, userDataCleared } from './userDataActions';

// A list of problems the user logged by hand:
// { id, title, platform, difficulty, url, date (YYYY-MM-DD), notes }
const practiceLogSlice = createSlice({
  name: 'practiceLog',
  initialState: { entries: [] },
  reducers: {
    entryAdded: {
      reducer(state, action) {
        state.entries.push(action.payload);
      },
      // prepare() builds the payload, so components only pass the form values
      prepare(entry) {
        return { payload: { ...entry, id: nanoid() } };
      }
    },
    entryUpdated(state, action) {
      const index = state.entries.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) state.entries[index] = action.payload;
    },
    entryRemoved(state, action) {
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

export const { entryAdded, entryUpdated, entryRemoved } = practiceLogSlice.actions;
export default practiceLogSlice.reducer;

export const selectLogEntries = (state) => state.practiceLog.entries;

const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };

// Search + platform filter + sort, memoized per combination of inputs
export const selectVisibleEntries = createSelector(
  [selectLogEntries, (_, filters) => filters],
  (entries, { search = '', platform = 'all', sort = 'newest' }) => {
    const query = search.trim().toLowerCase();
    const result = entries.filter(
      (e) =>
        (platform === 'all' || e.platform === platform) &&
        (!query || e.title.toLowerCase().includes(query) || e.notes.toLowerCase().includes(query))
    );
    const sorters = {
      newest: (a, b) => b.date.localeCompare(a.date),
      oldest: (a, b) => a.date.localeCompare(b.date),
      hardest: (a, b) => DIFFICULTY_ORDER[b.difficulty] - DIFFICULTY_ORDER[a.difficulty]
    };
    return [...result].sort(sorters[sort]);
  }
);
