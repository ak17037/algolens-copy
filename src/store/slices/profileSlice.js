import { createSlice } from '@reduxjs/toolkit';
import { PROFILES } from '../../data/mockData';
import { recalculateProfileFromConnections } from '../../data/platformService';

const loadSavedProfile = () => {
  try {
    const raw = localStorage.getItem('algolens_active_profile');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(e);
  }
  return PROFILES[0];
};

const initialState = {
  activeProfile: loadSavedProfile(),
  allProfiles: PROFILES
};

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfile: (state, action) => {
      state.activeProfile = { ...state.activeProfile, ...action.payload };
      try {
        localStorage.setItem('algolens_active_profile', JSON.stringify(state.activeProfile));
      } catch (e) {
        console.warn(e);
      }
    },
    switchProfileById: (state, action) => {
      const found = state.allProfiles.find((p) => p.id === action.payload);
      if (found) {
        state.activeProfile = found;
        try {
          localStorage.setItem('algolens_active_profile', JSON.stringify(found));
        } catch (e) {
          console.warn(e);
        }
      }
    },
    syncAggregatedStats: (state, action) => {
      const connections = action.payload;
      const updated = recalculateProfileFromConnections(state.activeProfile, connections);
      state.activeProfile = updated;
      try {
        localStorage.setItem('algolens_active_profile', JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
    }
  }
});

export const { updateProfile, switchProfileById, syncAggregatedStats } = profileSlice.actions;

export const selectActiveProfile = (state) => state.profile.activeProfile;
export const selectAllProfiles = (state) => state.profile.allProfiles;

export default profileSlice.reducer;
