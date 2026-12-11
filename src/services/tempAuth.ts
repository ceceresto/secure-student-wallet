// TEMP: delete this file when feature/auth-redux is merged (the Leader's login creates the session).
import { supabase } from './supabaseClient';

// Signs in anonymously ONLY if this device has no session yet, so it is harmless if left in.
export async function ensureTempSession(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw new Error(error.message);
  }
}