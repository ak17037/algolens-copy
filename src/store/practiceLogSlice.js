import { createSlice } from '@reduxjs/toolkit';
import { userDataCleared, userDataLoaded } from './userDataActions';

// Problems the user logged by hand: { id, title, platform, difficulty, url, date, notes }
const practiceLogSlice = createSlice({
  name: 'practiceLog',
  initialState: { entries: [] },
  reducers: {
    entryAdded: (state, action) => {
      state.entries.push(action.payload);
    },
    entryRemoved: (state, action) => {
      state.entries = state.entries.filter((entry) => entry.id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(userDataLoaded, (state, action) => {
        state.entries = action.payload.data?.practiceLog || [];
      })
      .addCase(userDataCleared, (state) => {
        state.entries = [];
      });
  }
});

export const { entryAdded, entryRemoved } = practiceLogSlice.actions;
export default practiceLogSlice.reducer;
