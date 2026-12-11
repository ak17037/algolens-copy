import { configureStore } from '@reduxjs/toolkit';
import platformsReducer from './platformsSlice';
import goalsReducer from './goalsSlice';
import practiceLogReducer from './practiceLogSlice';

// Redux Toolkit holds the app's data: platform stats, goals and the practice log.
// React Context holds the logged-in user and the interface state (theme, menu, toast).
export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: { platforms: platformsReducer, goals: goalsReducer, practiceLog: practiceLogReducer },
    preloadedState
  });

export default createAppStore();
