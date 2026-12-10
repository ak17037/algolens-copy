import { createAction } from '@reduxjs/toolkit';

// Handled by every slice: load a profile's saved data after login, wipe it on logout
export const userDataLoaded = createAction('user/dataLoaded'); // payload: { userId, data }
export const userDataCleared = createAction('user/dataCleared');
