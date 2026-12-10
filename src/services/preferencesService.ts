import { supabase } from './supabaseClient';
import { requireUserId } from './supabaseSession';

export type Preferences = {
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
};

export async function fetchPreferences(): Promise<Preferences | null> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('preferences')
    .select('biometric_enabled, notifications_enabled, dark_mode')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    biometricEnabled: data.biometric_enabled,
    notificationsEnabled: data.notifications_enabled,
    darkMode: data.dark_mode,
  };
}

export async function upsertPreferences(prefs: Preferences): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase.from('preferences').upsert(
    {
      user_id: userId,
      biometric_enabled: prefs.biometricEnabled,
      notifications_enabled: prefs.notificationsEnabled,
      dark_mode: prefs.darkMode,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (error) throw new Error(error.message);
}