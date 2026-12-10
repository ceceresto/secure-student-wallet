<<<<<<< HEAD
import { supabase } from "./supabaseClient";

export type DashboardSummary = {
  balance: number;
  spent_today: number;
  savings: number;
};

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data, error } = await supabase
    .from("wallet_summary")
    .select("balance, spent_today, savings")
    .limit(1)
    .single();

  if (error) throw new Error(error.message);
  return data;
=======
import { supabase } from './supabaseClient';
import { requireUserId } from './supabaseSession';

export type DashboardSummary = { balance: number; spentToday: number; savings: number };

const DEFAULTS: DashboardSummary = { balance: 1500, spentToday: 250, savings: 600 };

// Returns the saved summary. The first time, it saves the defaults
// so the row appears in Supabase.
export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('dashboard_summary')
    .select('balance, spent_today, savings')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data) {
    return {
      balance: Number(data.balance),
      spentToday: Number(data.spent_today),
      savings: Number(data.savings),
    };
  }
  await saveDashboardSummary(DEFAULTS);
  return DEFAULTS;
}

export async function saveDashboardSummary(summary: DashboardSummary): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase.from('dashboard_summary').upsert(
    {
      user_id: userId,
      balance: summary.balance,
      spent_today: summary.spentToday,
      savings: summary.savings,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (error) throw new Error(error.message);
>>>>>>> 1a48f53dab6afcfbc306822f2306165e09ae7a33
}