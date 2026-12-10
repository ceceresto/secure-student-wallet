import { supabase } from './supabaseClient';

// Every table row belongs to the anonymous Supabase user created at login
// (see authService). Services call this before reading or writing.
export async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  const id = data.session?.user.id;
  if (!id) {
    throw new Error('Not signed in to Supabase yet. Log in first (anonymous sign-in must be enabled).');
  }
  return id;
}