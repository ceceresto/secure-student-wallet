import type { ScanKind } from '@/business/qrParser';
import type { ScanLog } from '@/services/scanLogService';


// Rule 1: ignore the same code scanned again within 60 seconds ----------
export const DUPLICATE_WINDOW_MS = 60_000;

export function isRecentDuplicate(history: ScanLog[], code: string, now = Date.now()): boolean {
  return history.some(
    (log) => log.code === code && now - new Date(log.scannedAt).getTime() < DUPLICATE_WINDOW_MS
  );
}


// Rule 2: SECURITY LEVELS (prepared for IAS later) ----------
export type SecurityLevel = 'standard' | 'elevated' | 'high';
const RANK: Record<SecurityLevel, number> = { standard: 0, elevated: 1, high: 2 };


// Minimum level needed for each kind of scan. Today everything is 'standard'.
// When security levels arrive, raise a value here (e.g. profile_import: 'elevated').
export const REQUIRED_LEVEL: Record<ScanKind, SecurityLevel> = {
  checkin: 'standard',
  profile_import: 'standard',
};


export function isAllowed(userLevel: SecurityLevel, required: SecurityLevel): boolean {
  return RANK[userLevel] >= RANK[required];
}