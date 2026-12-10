import { configureStore } from '@reduxjs/toolkit';
import platformsReducer from './platformsSlice';
import goalsReducer from './goalsSlice';
import practiceLogReducer from './practiceLogSlice';

// Redux holds the app's data (platform stats, goals, practice log).
// React Context holds the session and UI state (logged-in user, theme, toast).
export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: { platforms: platformsReducer, goals: goalsReducer, practiceLog: practiceLogReducer },
    preloadedState
  });

export default createAppStore();
