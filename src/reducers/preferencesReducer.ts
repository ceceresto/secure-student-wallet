import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Preferences } from '@/services/preferencesService';

type PreferencesState = {
  prefs: Preferences;
  loaded: boolean;
  loading: boolean;
  saving: boolean;
  error: string | null;
};

const initialState: PreferencesState = {
  prefs: { biometricEnabled: false, notificationsEnabled: true, darkMode: false },
  loaded: false,
  loading: false,
  saving: false,
  error: null,
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    cacheLoaded(state, action: PayloadAction<Preferences>) {
      if (!state.loaded) state.prefs = action.payload;
    },

    fetchRequested(state) { state.loading = true; state.error = null; },
    fetchSucceeded(state, action: PayloadAction<Preferences | null>) {
      state.loading = false;
      state.loaded = true;
      if (action.payload) state.prefs = action.payload;
    },
    fetchFailed(state, action: PayloadAction<string>) { state.loading = false; state.error = action.payload; },

    saveRequested(state, action: PayloadAction<Preferences>) {
      state.saving = true;
      state.error = null;
      state.prefs = action.payload;
    },
    saveSucceeded(state) { state.saving = false; },
    saveFailed(state, action: PayloadAction<string>) { state.saving = false; state.error = action.payload; },
  },
});

export const preferencesActions = preferencesSlice.actions;
export default preferencesSlice.reducer;
