import { configureStore } from '@reduxjs/toolkit';
import platformsReducer from './slices/platformsSlice';
import profileReducer from './slices/profileSlice';

export const store = configureStore({
  reducer: {
    platforms: platformsReducer,
    profile: profileReducer
  },
  devTools: process.env.NODE_ENV !== 'production'
});

export default store;
