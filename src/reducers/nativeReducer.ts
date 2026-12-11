import type { NewScanLog, ScanLog } from '@/services/scanLogService';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';


type NativeState = {
  history: ScanLog[];        // scans loaded from Supabase (newest first)
  loading: boolean;          // fetching history
  saving: boolean;           // inserting or clearing
  error: string | null;
  lastSaved: ScanLog | null; // the scan that was just saved (for the success message)
};

const initialState: NativeState = { history: [], loading: false, saving: false, error: null, lastSaved: null };


const nativeSlice = createSlice({
  name: 'native',
  initialState,
  reducers: {
    // READ history
    fetchHistoryRequested(state) { state.loading = true; state.error = null; },
    fetchHistorySucceeded(state, action: PayloadAction<ScanLog[]>) { state.loading = false; state.history = action.payload; },
    fetchHistoryFailed(state, action: PayloadAction<string>) { state.loading = false; state.error = action.payload; },
    
    // CREATE a scan
    saveScanRequested(state, _action: PayloadAction<NewScanLog>) { state.saving = true; state.error = null; state.lastSaved = null; },
    saveScanSucceeded(state, action: PayloadAction<ScanLog>) {
      state.saving = false;
      state.lastSaved = action.payload;
      state.history.unshift(action.payload); // newest first
    },
    saveScanFailed(state, action: PayloadAction<string>) { state.saving = false; state.error = action.payload; },

    // DELETE all
    clearHistoryRequested(state) { state.saving = true; state.error = null; },
    clearHistorySucceeded(state) { state.saving = false; state.history = []; state.lastSaved = null; },
    clearHistoryFailed(state, action: PayloadAction<string>) { state.saving = false; state.error = action.payload; },

    // UI helper: "Scan another" clears the previous result
    resetResult(state) { state.error = null; state.lastSaved = null; },
  },
});


export const nativeActions = nativeSlice.actions;
export default nativeSlice.reducer;

