import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchPlatformData } from '../services/platforms';
import { PLATFORMS } from '../config/platforms';
import { userDataCleared, userDataLoaded } from './userDataActions';

// accounts looks like: { codeforces: { handle, status: 'loading' | 'success' | 'error', error, data, lastSynced } }
const initialState = { ownerId: null, accounts: {}, syncingAll: false };

// Async thunk: fetch one platform's live data from its REST API
export const syncPlatform = createAsyncThunk('platforms/sync', async ({ platformId, handle }, { rejectWithValue }) => {
  try {
    return await fetchPlatformData(platformId, handle);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

// Refresh every connected platform, one at a time (kinder to the APIs' rate limits)
export const syncAllPlatforms = createAsyncThunk('platforms/syncAll', async (_, { getState, dispatch }) => {
  const accounts = getState().platforms.accounts;
  for (const platformId of Object.keys(accounts)) {
    await dispatch(syncPlatform({ platformId, handle: accounts[platformId].handle }));
  }
});

// Connect every platform with a well-known public profile, so a new user can try the app
export const connectSampleProfiles = createAsyncThunk('platforms/samples', async (_, { dispatch }) => {
  for (const platform of PLATFORMS) {
    await dispatch(syncPlatform({ platformId: platform.id, handle: platform.sampleHandle }));
  }
});

const platformsSlice = createSlice({
  name: 'platforms',
  initialState,
  reducers: {
    removePlatform: (state, action) => {
      delete state.accounts[action.payload];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncPlatform.pending, (state, action) => {
        const { platformId, handle } = action.meta.arg;
        const old = state.accounts[platformId];
        const sameUser = old && old.handle === handle.trim();
        // Keep the old numbers on screen while the same user is refreshed
        state.accounts[platformId] = {
          handle: handle.trim(),
          status: 'loading',
          error: null,
          data: sameUser ? old.data : null,
          lastSynced: sameUser ? old.lastSynced : null
        };
      })
      .addCase(syncPlatform.fulfilled, (state, action) => {
        const account = state.accounts[action.meta.arg.platformId];
        account.status = 'success';
        account.data = action.payload;
        account.lastSynced = Date.now();
      })
      .addCase(syncPlatform.rejected, (state, action) => {
        const account = state.accounts[action.meta.arg.platformId];
        account.status = 'error';
        account.error = action.payload;
      })
      // syncingAll is true while "Refresh all" or "Use sample profiles" is running
      .addCase(syncAllPlatforms.pending, (state) => {
        state.syncingAll = true;
      })
      .addCase(syncAllPlatforms.fulfilled, (state) => {
        state.syncingAll = false;
      })
      .addCase(connectSampleProfiles.pending, (state) => {
        state.syncingAll = true;
      })
      .addCase(connectSampleProfiles.fulfilled, (state) => {
        state.syncingAll = false;
      })
      .addCase(userDataLoaded, (state, action) => {
        state.ownerId = action.payload.userId;
        state.accounts = action.payload.data?.accounts || {};
        // A request that was still running when the tab closed never finished
        for (const account of Object.values(state.accounts)) {
          if (account.status === 'loading') {
            account.status = 'error';
            account.error = 'The last refresh did not finish.';
          }
        }
      })
      .addCase(userDataCleared, () => initialState);
  }
});

export const { removePlatform } = platformsSlice.actions;
export default platformsSlice.reducer;
