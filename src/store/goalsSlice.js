import { createSlice } from '@reduxjs/toolkit';
import { userDataLoaded, userDataCleared } from './userDataActions';

const initialState = {
  targetSolved: 500,
  weeklyTarget: 15,
  deadline: '' // YYYY-MM-DD, optional
};

const goalsSlice = createSlice({
  name: 'goals',
  initialState,
  reducers: {
    goalsUpdated(state, action) {
      return { ...state, ...action.payload };
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(userDataLoaded, (state, action) => ({ ...initialState, ...(action.payload.data?.goals ?? {}) }))
      .addCase(userDataCleared, () => initialState);
  }
});

export const { goalsUpdated } = goalsSlice.actions;
export const selectGoals = (state) => state.goals;
export default goalsSlice.reducer;
