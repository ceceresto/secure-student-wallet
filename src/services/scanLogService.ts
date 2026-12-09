
import type { ScanKind } from '@/business/qrParser'; // type-only import: no runtime dependency

import { supabase } from './supabaseClient';
import { requireUserId } from './supabaseSession';


export type ScanLog = {
  id: string;
  kind: ScanKind;
  label: string;
  code: string | null;
  securityLevel: string;
  scannedAt: string; // ISO date from Supabase
};

export type NewScanLog = { kind: ScanKind; label: string; code?: string | null; securityLevel?: string };


const COLUMNS = 'id, kind, label, code, security_level, scanned_at';

// Database row (snake_case) -> app object (camelCase)
function toScanLog(row: any): ScanLog {
  return {
    id: row.id,
    kind: row.kind,
    label: row.label,
    code: row.code,
    securityLevel: row.security_level,
    scannedAt: row.scanned_at,
  };
}


// CRUD Functionality for Scan Logs hereee owo

// READ: newest first
export async function fetchScanLogs(limit = 50): Promise<ScanLog[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('scan_logs')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('scanned_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map(toScanLog);
}

// CREATE: returns the saved row (with its id and timestamp from the database)
export async function insertScanLog(entry: NewScanLog): Promise<ScanLog> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('scan_logs')
    .insert({
      user_id: userId,
      kind: entry.kind,
      label: entry.label,
      code: entry.code ?? null,
      security_level: entry.securityLevel ?? 'standard',
    })
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return toScanLog(data);
}

// DELETE: clears this user's whole history
export async function removeAllScanLogs(): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase.from('scan_logs').delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}

