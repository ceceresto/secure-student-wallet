import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase keys. Copy .env.example to .env, fill it in, then restart with: npx expo start -c'
  );
}

// The static web export renders on a server where there is no window,
// so session storage is skipped there.
const isServer = Platform.OS === 'web' && typeof window === 'undefined';

// One shared client. Every service (auth, profile, preferences, dashboard)
// imports this file; components never import it directly.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: isServer ? undefined : AsyncStorage,
    persistSession: !isServer,
    autoRefreshToken: !isServer,
    detectSessionInUrl: false,
  },
});