import { supabase } from './supabaseClient';
import { requireUserId } from './supabaseSession';

export type Profile = { name: string; course: string; year: string };

export async function fetchProfile(): Promise<Profile | null> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('profiles')
    .select('name, course, year')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function upsertProfile(profile: Profile): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase
    .from('profiles')
    .upsert(
      { user_id: userId, ...profile, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    );
  if (error) throw new Error(error.message);
}

export async function removeProfile(): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}