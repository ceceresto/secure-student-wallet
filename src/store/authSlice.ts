import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type AuthState = {
  initialized: boolean; // true once we know whether a PIN already exists
  loading: boolean;
  hasPin: boolean;
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null; // Supabase user id, used by the other slices' services
  error: string | null;
};

const initialState: AuthState = {
  initialized: false,
  loading: false,
  hasPin: false,
  isAuthenticated: false,
  token: null,
  userId: null,
  error: null,
};

export type AuthSession = { token: string; userId: string | null };

// Actions ending in "Request" are caught by authSaga (it does the async work).
// "Success" / "Failure" are dispatched by the saga with the result.
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    checkPinRequest(state) {
      state.loading = true;
    },
    checkPinSuccess(state, action: PayloadAction<boolean>) {
      state.loading = false;
      state.initialized = true;
      state.hasPin = action.payload;
    },

    setupPinRequest(state, _action: PayloadAction<string>) {
      state.loading = true;
      state.error = null;
    },
    loginRequest(state, _action: PayloadAction<string>) {
      state.loading = true;
      state.error = null;
    },
    biometricLoginRequest(state) {
      state.loading = true;
      state.error = null;
    },
    authSuccess(state, action: PayloadAction<AuthSession>) {
      state.loading = false;
      state.hasPin = true;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.userId = action.payload.userId;
    },
    authFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    clearError(state) {
      state.error = null;
    },

    logoutRequest(state) {
      state.loading = true;
    },
    // rootReducer also wipes the WHOLE Redux state when this fires.
    logoutSuccess() {
      return initialState;
    },

    forgetPinRequest(state) {
      state.loading = true;
    },
    forgetPinSuccess() {
      return initialState;
    },
  },
});

export const {
  checkPinRequest,
  checkPinSuccess,
  setupPinRequest,
  loginRequest,
  biometricLoginRequest,
  authSuccess,
  authFailure,
  clearError,
  logoutRequest,
  logoutSuccess,
  forgetPinRequest,
  forgetPinSuccess,
} = authSlice.actions;

export default authSlice.reducer;