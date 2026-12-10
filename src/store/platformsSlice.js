import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { fetchPlatformData } from '../services/platforms';
import { userDataLoaded, userDataCleared } from './userDataActions';

// accounts: { [platformId]: { handle, status: 'idle'|'loading'|'success'|'error', error, data, lastSynced } }
const initialState = {
  ownerId: null, // id of the user whose data is loaded
  accounts: {},
  syncingAll: false
};

// Fetch one platform's live data
export const syncPlatform = createAsyncThunk('platforms/sync', async ({ platformId, handle }, { rejectWithValue }) => {
  try {
    const data = await fetchPlatformData(platformId, handle);
    return { platformId, data };
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// Refresh every connected platform, one at a time (kinder to API rate limits)
export const syncAllPlatforms = createAsyncThunk('platforms/syncAll', async (_, { getState, dispatch }) => {
  const accounts = getState().platforms.accounts;
  const ids = Object.keys(accounts).filter((id) => accounts[id].handle);
  for (const platformId of ids) {
    await dispatch(syncPlatform({ platformId, handle: accounts[platformId].handle }));
  }
  return ids.length;
});

const platformsSlice = createSlice({
  name: 'platforms',
  initialState,
  reducers: {
    removePlatform(state, action) {
      delete state.accounts[action.payload];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncPlatform.pending, (state, action) => {
        const { platformId, handle } = action.meta.arg;
        const previous = state.accounts[platformId];
        state.accounts[platformId] = {
          data: previous?.handle === handle.trim() ? previous.data : null, // keep old data while refreshing
          lastSynced: previous?.lastSynced ?? null,
          handle: handle.trim(),
          status: 'loading',
          error: null
        };
      })
      .addCase(syncPlatform.fulfilled, (state, action) => {
        const account = state.accounts[action.payload.platformId];
        account.status = 'success';
        account.data = action.payload.data;
        account.lastSynced = Date.now();
      })
      .addCase(syncPlatform.rejected, (state, action) => {
        const account = state.accounts[action.meta.arg.platformId];
        account.status = 'error';
        account.error = action.payload ?? action.error.message;
      })
      .addCase(syncAllPlatforms.pending, (state) => {
        state.syncingAll = true;
      })
      .addCase(syncAllPlatforms.fulfilled, (state) => {
        state.syncingAll = false;
      })
      .addCase(userDataLoaded, (state, action) => {
        const saved = action.payload.data?.accounts ?? {};
        state.ownerId = action.payload.userId;
        state.syncingAll = false;
        state.accounts = {};
        for (const [id, account] of Object.entries(saved)) {
          // a request that was running when the tab closed never finished
          state.accounts[id] = { ...account, status: account.status === 'loading' ? 'idle' : account.status };
        }
      })
      .addCase(userDataCleared, () => initialState);
  }
});

export const { removePlatform } = platformsSlice.actions;
export default platformsSlice.reducer;

// ─── Selectors ───
export const selectAccounts = (state) => state.platforms.accounts;
export const selectAccount = (platformId) => (state) => state.platforms.accounts[platformId] ?? null;
export const selectSyncingAll = (state) => state.platforms.syncingAll;

// Memoized: only recalculated when accounts change
export const selectConnectedAccounts = createSelector([selectAccounts], (accounts) =>
  Object.entries(accounts)
    .filter(([, account]) => account.data)
    .map(([platformId, account]) => ({ platformId, ...account }))
);

export const selectSummary = createSelector([selectConnectedAccounts], (connected) => {
  const totalSolved = connected.reduce((sum, a) => sum + (a.data.solved ?? 0), 0);
  const rated = connected.filter((a) => a.data.rating);
  const best = rated.reduce(
    (top, a) => (!top || a.data.rating > top.rating ? { platformId: a.platformId, rating: a.data.rating } : top),
    null
  );
  return { totalSolved, connectedCount: connected.length, bestRating: best };
});
