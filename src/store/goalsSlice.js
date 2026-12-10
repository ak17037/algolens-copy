import { createSlice } from '@reduxjs/toolkit';
import { userDataCleared, userDataLoaded } from './userDataActions';

const initialState = { targetSolved: 500, weeklyTarget: 15, deadline: '' };

const goalsSlice = createSlice({
  name: 'goals',
  initialState,
  reducers: {
    goalsUpdated: (state, action) => ({ ...state, ...action.payload })
  },
  extraReducers: (builder) => {
    builder
      .addCase(userDataLoaded, (state, action) => ({ ...initialState, ...action.payload.data?.goals }))
      .addCase(userDataCleared, () => initialState);
  }
});

export const { goalsUpdated } = goalsSlice.actions;
export default goalsSlice.reducer;
