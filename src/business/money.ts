import type { DashboardSummary } from '@/services/dashboardService';

export type MoneyAction = 'add' | 'spend' | 'save';

export type ActionResult =
  | { ok: true; summary: DashboardSummary }
  | { ok: false; error: string };

const MAX_AMOUNT = 1_000_000;

// Work in whole centavos so 0.1 + 0.2 never becomes 0.30000000000000004.
const round2 = (n: number) => Math.round(n * 100) / 100;

export function formatPeso(n: number): string {
  return (
    '₱ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

// Validates the typed amount and returns the new summary for the chosen action.
//   add   -> balance goes up
//   spend -> balance goes down, total spent goes up
//   save  -> balance goes down, savings go up
export function applyMoneyAction(
  summary: DashboardSummary,
  action: MoneyAction,
  raw: string
): ActionResult {
  const text = raw.replace(/,/g, '').trim();
  if (!text) return { ok: false, error: 'Enter an amount first.' };
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return { ok: false, error: 'Use a positive number with up to 2 decimals.' };
  }

  const amount = Number(text);
  if (amount <= 0) return { ok: false, error: 'Amount must be greater than 0.' };
  if (amount > MAX_AMOUNT) return { ok: false, error: 'Maximum is ₱1,000,000 per action.' };
  if (action !== 'add' && amount > summary.balance) {
    return { ok: false, error: 'Not enough balance for that amount.' };
  }

  if (action === 'add') {
    return { ok: true, summary: { ...summary, balance: round2(summary.balance + amount) } };
  }
  if (action === 'spend') {
    return {
      ok: true,
      summary: {
        ...summary,
        balance: round2(summary.balance - amount),
        spentToday: round2(summary.spentToday + amount),
      },
    };
  }
  return {
    ok: true,
    summary: {
      ...summary,
      balance: round2(summary.balance - amount),
      savings: round2(summary.savings + amount),
    },
  };
}