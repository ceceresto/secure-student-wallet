import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { DashboardSummary } from '@/services/dashboardService';

export type SaveStatus = 'idle' | 'saving' | 'saved';

export type DashboardState = {
  summary: DashboardSummary | null; // what the screen shows
  confirmed: DashboardSummary | null; // last version Supabase confirmed
  loading: boolean;
  saveStatus: SaveStatus;
  error: string | null;
};

const initialState: DashboardState = {
  summary: null,
  confirmed: null,
  loading: false,
  saveStatus: 'idle',
  error: null,
};

// "Request" actions are caught by dashboardSaga, which does the async work.
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    fetchSummaryRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchSummarySuccess(state, action: PayloadAction<DashboardSummary>) {
      state.loading = false;
      state.summary = action.payload;
      state.confirmed = action.payload;
      state.saveStatus = 'idle';
    },
    summaryFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },

    // The screen updates instantly; the saga saves the new numbers to Supabase.
    saveSummaryRequest(state, action: PayloadAction<DashboardSummary>) {
      state.summary = action.payload;
      state.saveStatus = 'saving';
      state.error = null;
    },
    saveSummarySuccess(state, action: PayloadAction<DashboardSummary>) {
      state.confirmed = action.payload;
      state.saveStatus = 'saved';
    },
    // Supabase said no: roll the screen back to the last confirmed numbers.
    saveSummaryFailure(state, action: PayloadAction<string>) {
      state.summary = state.confirmed;
      state.saveStatus = 'idle';
      state.error = action.payload;
    },
  },
});

export const {
  fetchSummaryRequest,
  fetchSummarySuccess,
  summaryFailure,
  saveSummaryRequest,
  saveSummarySuccess,
  saveSummaryFailure,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;