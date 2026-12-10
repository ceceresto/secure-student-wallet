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
}