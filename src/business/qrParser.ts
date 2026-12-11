import { validateProfile } from '@/business/validation';

export type ScanKind = 'checkin' | 'profile_import';
export type ProfilePayload = { name: string; course: string; year: string };


// A scan result is EITHER ok (with data) OR a failure (with a message)
export type ParsedScan =
  | { ok: true; kind: 'checkin'; code: string; label: string }
  | { ok: true; kind: 'profile_import'; profile: ProfilePayload }
  | { ok: false; error: string };
export type ScanOk = Extract<ParsedScan, { ok: true }>;

const NOT_VALID = 'This is not a student wallet QR code.';


// Accepted QR text (in JSON):
//   check-in : {"type":"checkin","code":"LIB-001","place":"Library Entrance"}
//   profile  : {"type":"profile","name":"Juan Dela Cruz","course":"BSIT","year":"3"}

export function parseScan(raw: string): ParsedScan {
  let data: any;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: NOT_VALID }; // links and random text end up here
  }
  if (typeof data !== 'object' || data === null) return { ok: false, error: NOT_VALID };

  const type = data.type ?? 'profile';
  if (type === 'checkin') return parseCheckin(data);
  if (type === 'profile') return parseProfile(data);
  return { ok: false, error: 'Unknown QR type.' };
}


function parseCheckin(data: any): ParsedScan {
  const code = String(data.code ?? '').trim();
  const place = String(data.place ?? '').trim();
  if (!/^[A-Za-z0-9_-]{3,30}$/.test(code)) {
    return { ok: false, error: 'Check-in code is missing or invalid.' };
  }
  if (place.length < 2 || place.length > 60) {
    return { ok: false, error: 'Place name is missing or invalid.' };
  }
  return { ok: true, kind: 'checkin', code, label: place };
}


function parseProfile(data: any): ParsedScan {
  const candidate = {
    name: String(data.name ?? '').trim(),
    course: String(data.course ?? '').trim(),
    year: String(data.year ?? '').trim(),
  };
  // Reusing kay chincherenchen rules: scanned data follows the same rules as typed data
  const result = validateProfile(candidate);
  if (!result.valid) {
    return { ok: false, error: Object.values(result.errors)[0] as string };
  }
  return { ok: true, kind: 'profile_import', profile: candidate };
}
