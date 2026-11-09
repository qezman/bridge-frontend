import type { RatesSnapshot } from "../types/api";

// Mirrors bridge-backend/src/lib/pricing.ts so step 1 shows exactly what the server charges
const RATE_SCALE_DIGITS = 6;
const RATE_SCALE = 10n ** BigInt(RATE_SCALE_DIGITS);

export interface Quote {
  rate: string;
  fee: number;
  converted: number;
  recipientReceives: number;
}

export type AmountIssue = { kind: "empty" } | { kind: "belowMin" | "aboveMax"; limit: number };

function toScaledRate(rate: string) {
  const [whole = "0", fraction = ""] = rate.split(".");
  const padded = fraction.padEnd(RATE_SCALE_DIGITS, "0").slice(0, RATE_SCALE_DIGITS);
  return BigInt(whole) * RATE_SCALE + BigInt(padded);
}

export const sourceCurrencies = (snapshot: RatesSnapshot) => [
  ...new Set(snapshot.rates.map((r) => r.source_currency)),
];

export const targetCurrencies = (snapshot: RatesSnapshot, source: string) =>
  snapshot.rates.filter((r) => r.source_currency === source).map((r) => r.target_currency);

export const findRate = (snapshot: RatesSnapshot, source: string, target: string) =>
  snapshot.rates.find((r) => r.source_currency === source && r.target_currency === target)?.rate ??
  null;

export function quote(
  snapshot: RatesSnapshot,
  { amount, source, target }: { amount: number; source: string; target: string },
): Quote | null {
  const rate = findRate(snapshot, source, target);
  if (!rate) return null;

  const safeAmount = Number.isInteger(amount) && amount > 0 ? amount : 0;
  const fixedFee = snapshot.fee.fixed[source] ?? 0;
  const fee = fixedFee + Math.round((safeAmount * snapshot.fee.percent_bps) / 10_000);
  const converted = Math.max(safeAmount - fee, 0);
  const recipientReceives = Number((BigInt(converted) * toScaledRate(rate)) / RATE_SCALE);

  return { rate, fee, converted, recipientReceives };
}

export function validateAmount(snapshot: RatesSnapshot, amount: number | null): AmountIssue | null {
  const { min_amount: min, max_amount: max } = snapshot.limits;
  if (amount === null || amount === 0) return { kind: "empty" };
  if (amount < min) return { kind: "belowMin", limit: min };
  if (amount > max) return { kind: "aboveMax", limit: max };
  return null;
}
