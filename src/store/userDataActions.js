import { createAction } from '@reduxjs/toolkit';

// Shared by every slice: load a user's saved data after login, wipe it on logout
export const userDataLoaded = createAction('user/dataLoaded'); // payload: { userId, data }
export const userDataCleared = createAction('user/dataCleared');
