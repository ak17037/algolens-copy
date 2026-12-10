import { configureStore } from '@reduxjs/toolkit';
import platformsReducer from './platformsSlice';
import goalsReducer from './goalsSlice';
import practiceLogReducer from './practiceLogSlice';

// Redux holds the app's data (platform stats, goals, practice log).
// React Context holds session/UI concerns (logged-in user, theme, toasts).
export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      platforms: platformsReducer,
      goals: goalsReducer,
      practiceLog: practiceLogReducer
    },
    preloadedState,
    devTools: import.meta.env.DEV
  });
}

const store = createAppStore();
export default store;
