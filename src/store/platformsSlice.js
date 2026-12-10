import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { fetchPlatformData } from '../services/platforms';
import { userDataCleared, userDataLoaded } from './userDataActions';

// accounts: { codeforces: { handle, status: 'loading' | 'success' | 'error', error, data, lastSynced }, ... }
const initialState = { ownerId: null, accounts: {}, syncingAll: false };

// Fetch one platform's live data (REST API call)
export const syncPlatform = createAsyncThunk('platforms/sync', async ({ platformId, handle }, { rejectWithValue }) => {
  try {
    return await fetchPlatformData(platformId, handle);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// Refresh every connected platform, one at a time (kinder to API rate limits)
export const syncAllPlatforms = createAsyncThunk('platforms/syncAll', async (_, { getState, dispatch }) => {
  for (const [platformId, account] of Object.entries(getState().platforms.accounts)) {
    await dispatch(syncPlatform({ platformId, handle: account.handle }));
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
        const sameHandle = old?.handle === handle.trim();
        // keep the old data on screen while refreshing the same user
        state.accounts[platformId] = {
          handle: handle.trim(),
          status: 'loading',
          error: null,
          data: sameHandle ? old.data : null,
          lastSynced: sameHandle ? old.lastSynced : null
        };
      })
      .addCase(syncPlatform.fulfilled, (state, action) => {
        Object.assign(state.accounts[action.meta.arg.platformId], {
          status: 'success',
          data: action.payload,
          lastSynced: Date.now()
        });
      })
      .addCase(syncPlatform.rejected, (state, action) => {
        Object.assign(state.accounts[action.meta.arg.platformId], { status: 'error', error: action.payload });
      })
      .addCase(syncAllPlatforms.pending, (state) => {
        state.syncingAll = true;
      })
      .addCase(syncAllPlatforms.fulfilled, (state) => {
        state.syncingAll = false;
      })
      .addCase(userDataLoaded, (state, action) => {
        state.ownerId = action.payload.userId;
        state.accounts = action.payload.data?.accounts ?? {};
        // a request that was still running when the tab closed never finished
        for (const account of Object.values(state.accounts)) {
          if (account.status === 'loading')
            Object.assign(account, { status: 'error', error: 'The last refresh did not finish.' });
        }
      })
      .addCase(userDataCleared, () => initialState);
  }
});

export const { removePlatform } = platformsSlice.actions;
export default platformsSlice.reducer;

// Memoized selector: totals are only recalculated when the accounts change
export const selectSummary = createSelector([(state) => state.platforms.accounts], (accounts) => {
  const connected = Object.entries(accounts).filter(([, a]) => a.data);
  const rated = connected.filter(([, a]) => a.data.rating).sort(([, a], [, b]) => b.data.rating - a.data.rating);
  return {
    connectedCount: connected.length,
    totalSolved: connected.reduce((sum, [, a]) => sum + (a.data.solved ?? 0), 0),
    bestRating: rated.length ? { platformId: rated[0][0], rating: rated[0][1].data.rating } : null
  };
});
