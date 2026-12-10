import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DashboardSummary } from "../services/dashboardService";

type DashboardState = {
  data: DashboardSummary | null;
  loading: boolean;
  error: string | null;
};

const initialState: DashboardState = { data: null, loading: false, error: null };

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    fetchSummaryRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchSummarySuccess(state, action: PayloadAction<DashboardSummary>) {
      state.loading = false;
      state.data = action.payload;
    },
    fetchSummaryFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchSummaryRequest, fetchSummarySuccess, fetchSummaryFailure } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;