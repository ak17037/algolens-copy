import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  CODING_PLATFORMS,
  getStoredConnections,
  saveStoredConnections,
  testAndFetchPlatform
} from '../../data/platformService';

// Async thunk to fetch live data for a specific platform
export const fetchPlatformStats = createAsyncThunk(
  'platforms/fetchStats',
  async ({ platformId, handle }, { rejectWithValue }) => {
    try {
      const result = await testAndFetchPlatform(platformId, handle);
      return { platformId, handle, data: result.data, source: result.source };
    } catch (err) {
      return rejectWithValue({ platformId, message: err.message });
    }
  }
);

// Async thunk to sync all currently connected platforms
export const syncAllPlatforms = createAsyncThunk(
  'platforms/syncAll',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { platforms } = getState();
      const connected = CODING_PLATFORMS.filter(
        (p) => platforms.connections[p.id]?.connected && platforms.connections[p.id]?.handle
      );

      const results = {};
      for (const p of connected) {
        try {
          const res = await testAndFetchPlatform(p.id, platforms.connections[p.id].handle);
          results[p.id] = {
            data: res.data,
            source: res.source,
            lastSynced: new Date().toISOString()
          };
        } catch (e) {
          console.warn(`Sync failed for ${p.name}`, e);
        }
      }
      return results;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialConnections = getStoredConnections('arjun');

const initialState = {
  connections: initialConnections,
  fetchingPlatformId: null,
  syncingAll: false,
  syncStatusMsg: '',
  lastSyncedAll: null,
  error: null
};

export const platformsSlice = createSlice({
  name: 'platforms',
  initialState,
  reducers: {
    updatePlatformHandle: (state, action) => {
      const { platformId, handle } = action.payload;
      if (!state.connections[platformId]) {
        state.connections[platformId] = { connected: false, data: null, handle: '' };
      }
      state.connections[platformId].handle = handle;
      saveStoredConnections('arjun', state.connections);
    },
    disconnectPlatform: (state, action) => {
      const platformId = action.payload;
      state.connections[platformId] = {
        connected: false,
        handle: '',
        status: 'disconnected',
        lastSynced: null,
        data: null
      };
      saveStoredConnections('arjun', state.connections);
    },
    setConnectionManual: (state, action) => {
      const { platformId, data, source } = action.payload;
      state.connections[platformId] = {
        ...state.connections[platformId],
        connected: true,
        status: 'synced',
        lastSynced: new Date().toISOString(),
        data,
        source
      };
      saveStoredConnections('arjun', state.connections);
    }
  },
  extraReducers: (builder) => {
    // Single platform fetch
    builder
      .addCase(fetchPlatformStats.pending, (state, action) => {
        state.fetchingPlatformId = action.meta.arg.platformId;
        state.error = null;
      })
      .addCase(fetchPlatformStats.fulfilled, (state, action) => {
        const { platformId, handle, data, source } = action.payload;
        state.fetchingPlatformId = null;
        state.connections[platformId] = {
          connected: true,
          handle,
          status: 'synced',
          lastSynced: new Date().toISOString(),
          source,
          data
        };
        saveStoredConnections('arjun', state.connections);
      })
      .addCase(fetchPlatformStats.rejected, (state, action) => {
        state.fetchingPlatformId = null;
        state.error = action.payload?.message || 'Failed to sync platform';
      });

    // Sync all
    builder
      .addCase(syncAllPlatforms.pending, (state) => {
        state.syncingAll = true;
        state.syncStatusMsg = 'Contacting coding platform APIs...';
      })
      .addCase(syncAllPlatforms.fulfilled, (state, action) => {
        state.syncingAll = false;
        state.syncStatusMsg = '';
        state.lastSyncedAll = new Date().toISOString();

        // Merge updated results
        Object.entries(action.payload).forEach(([platId, res]) => {
          if (state.connections[platId]) {
            state.connections[platId].data = res.data;
            state.connections[platId].source = res.source;
            state.connections[platId].lastSynced = res.lastSynced;
            state.connections[platId].status = 'synced';
          }
        });
        saveStoredConnections('arjun', state.connections);
      })
      .addCase(syncAllPlatforms.rejected, (state, action) => {
        state.syncingAll = false;
        state.syncStatusMsg = '';
        state.error = action.payload || 'Failed to sync all platforms';
      });
  }
});

export const { updatePlatformHandle, disconnectPlatform, setConnectionManual } = platformsSlice.actions;

// Selectors
export const selectConnections = (state) => state.platforms.connections;
export const selectConnectedCount = (state) =>
  Object.values(state.platforms.connections).filter((c) => c?.connected).length;
export const selectIsSyncing = (state) => state.platforms.syncingAll;
export const selectFetchingPlatformId = (state) => state.platforms.fetchingPlatformId;

export default platformsSlice.reducer;
