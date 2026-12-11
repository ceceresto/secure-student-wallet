import * as LocalAuthentication from 'expo-local-authentication';

import { validatePin } from '@/business/validation';
import {
  clearAuthToken,
  clearSensitiveInfo,
  getPin,
  saveAuthToken,
  savePin,
} from './secureStorage';
import { supabase } from './supabaseClient';

export type AuthSession = { token: string; userId: string | null };

// Gives this device a Supabase user (anonymous) so every row the other
// services save is tied to one user. The session is kept on logout so the
// user's data is still there at the next login.
async function ensureSupabaseUser(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session.user.id;

    const { data: created, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    return created.user?.id ?? null;
  } catch (e) {
    console.warn('Supabase session unavailable (is anonymous sign-in enabled?)', e);
    return null;
  }
}

async function startSession(): Promise<AuthSession> {
  const token = 'demo-token-' + Date.now();
  await saveAuthToken(token);
  const userId = await ensureSupabaseUser();
  return { token, userId };
}

export async function hasStoredPin(): Promise<boolean> {
  return !!(await getPin());
}

export async function setupPin(pin: string): Promise<AuthSession> {
  const check = validatePin(pin);
  if (!check.valid) throw new Error(check.error ?? 'Invalid PIN');
  await savePin(pin);
  return startSession();
}

export async function loginWithPin(pin: string): Promise<AuthSession> {
  const stored = await getPin();
  if (!stored) throw new Error('No PIN found. Please create one.');
  if (pin !== stored) throw new Error('Incorrect PIN. Please try again.');
  return startSession();
}

export async function loginWithBiometrics(): Promise<AuthSession> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  if (!hasHardware || !enrolled) {
    throw new Error('Biometrics are not set up on this device. Use your PIN.');
  }
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock your wallet',
    fallbackLabel: 'Use PIN',
  });
  if (!result.success) throw new Error('Biometric sign-in was cancelled or failed.');
  return startSession();
}

export async function logout(): Promise<void> {
  await clearAuthToken();
}

export async function forgetPin(): Promise<void> {
  await clearSensitiveInfo();
}