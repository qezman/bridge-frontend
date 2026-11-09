import { createStore } from "../lib/store";
import { parseAmountToMinor } from "../lib/money";
import { uuid } from "../lib/uuid";
import type { CreateTransferPayload, Recipient } from "../types/api";

// The in-progress form lives in memory only; a refresh starts over and nothing touches the device
export interface SendFlow {
  amountText: string;
  source: string;
  target: string;
  recipient: Recipient;
  attempt: { key: string; signature: string } | null;
}

const initialState: SendFlow = {
  amountText: "100",
  source: "GBP",
  target: "NGN",
  recipient: { name: "", bank: "", account_number: "" },
  attempt: null,
};

export const sendFlowStore = createStore(initialState);

export const updateSendFlow = (patch: Partial<SendFlow>) =>
  sendFlowStore.set((s) => ({ ...s, ...patch }));

export const updateRecipient = (patch: Partial<Recipient>) =>
  sendFlowStore.set((s) => ({ ...s, recipient: { ...s.recipient, ...patch } }));

export const resetSendFlow = () => sendFlowStore.set(initialState);

export const toPayload = (state: SendFlow): CreateTransferPayload => ({
  amount: parseAmountToMinor(state.amountText) ?? 0,
  source_currency: state.source,
  target_currency: state.target,
  recipient: {
    name: state.recipient.name.trim(),
    bank: state.recipient.bank,
    account_number: state.recipient.account_number,
  },
});

// One key per attempt: retries reuse it, editing the transfer makes a new attempt with a new key
export function idempotencyKeyFor(payload: CreateTransferPayload) {
  const signature = JSON.stringify(payload);
  const { attempt } = sendFlowStore.get();
  if (attempt?.signature === signature) return attempt.key;

  const key = uuid();
  sendFlowStore.set((s) => ({ ...s, attempt: { key, signature } }));
  return key;
}
