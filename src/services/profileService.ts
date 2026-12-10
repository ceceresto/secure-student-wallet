import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProfileData } from '../business/profileStorage';
import { supabase } from './supabaseClient';

const TABLE = 'profiles';
const USER_ID_KEY = 'user_id';

// Stand-in: swap for the group's shared user id once the leader decides
export async function getUserId(): Promise<string> {
  let id = await AsyncStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await AsyncStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

export async function fetchProfileRemote(userId: string): Promise<ProfileData | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('name, course, year')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveProfileRemote(userId: string, profile: ProfileData): Promise<ProfileData> {
  const { data, error } = await supabase
    .from(TABLE)
    .upsert({ user_id: userId, ...profile, updated_at: new Date().toISOString() })
    .select('name, course, year')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProfileRemote(userId: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('user_id', userId);
  if (error) throw error;
}