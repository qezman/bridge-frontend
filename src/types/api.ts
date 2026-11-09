export type TransferStatus = "pending" | "processing" | "completed";

export type DbState = "ok" | "read_only" | "down";

export interface Recipient {
  name: string;
  bank: string;
  account_number: string;
}

export interface Transfer {
  id: string;
  status: TransferStatus;
  amount: number;
  source_currency: string;
  target_currency: string;
  fx_rate: string;
  fee: number;
  recipient_receives: number;
  recipient: Recipient;
  created_at: string;
  region: string;
}

export interface CreateTransferPayload {
  amount: number;
  source_currency: string;
  target_currency: string;
  recipient: Recipient;
}

export interface RateEntry {
  source_currency: string;
  target_currency: string;
  rate: string;
}

export interface RatesSnapshot {
  minor_unit_digits: number;
  limits: { min_amount: number; max_amount: number };
  fee: { percent_bps: number; fixed: Record<string, number> };
  rates: RateEntry[];
}

export interface DeepHealth {
  db: DbState;
}
