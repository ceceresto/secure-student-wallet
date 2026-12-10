import { store } from '@/store';
import { logoutRequest } from '@/store/authSlice';

export function isValidPin(value: string): boolean {
  return /^\d{4,6}$/.test(value);
}

// Kept with the same name so dashboard.tsx does not need to change.
// It now just dispatches to Redux; authSaga does the real work.
export function handleLogout() {
  store.dispatch(logoutRequest());
}