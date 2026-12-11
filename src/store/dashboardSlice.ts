import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { DashboardSummary } from '@/services/dashboardService';

export type DashboardState = {
  summary: DashboardSummary | null;
  loading: boolean;
  error: string | null;
};

const initialState: DashboardState = { summary: null, loading: false, error: null };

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
    },
    // The screen updates instantly; the saga saves the new numbers to Supabase.
    saveSummaryRequest(state, action: PayloadAction<DashboardSummary>) {
      state.summary = action.payload;
      state.error = null;
    },
    summaryFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchSummaryRequest,
  fetchSummarySuccess,
  saveSummaryRequest,
  summaryFailure,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;