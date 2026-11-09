import { corridorFor } from "../../data/corridors";
import { strings } from "../../content/strings";
import type { Recipient } from "../../types/api";

const t = strings.recipient;
const NAME_PATTERN = /^[\p{L}][\p{L}\p{M} .'’-]*$/u;

export type RecipientField = keyof Recipient;
export type RecipientErrors = Partial<Record<RecipientField, string>>;

type Validator = (value: string, context: { target: string }) => string | null;

// Each returns a specific, kind message, or null when the value is fine
export const validators: Record<RecipientField, Validator> = {
  name(value) {
    const name = value.trim();
    if (!name) return t.name.empty;
    if (!NAME_PATTERN.test(name)) return t.name.invalid;
    if (name.length < 3 || !name.includes(" ")) return t.name.tooShort;
    return null;
  },

  bank(value, { target }) {
    return corridorFor(target).banks.includes(value) ? null : t.bank.empty;
  },

  account_number(value, { target }) {
    const rule = corridorFor(target).account;
    if (!value) return t.accountNumber.empty;
    if (!/^\d+$/.test(value)) return t.accountNumber.digitsOnly;
    if (value.length < rule.min || value.length > rule.max) {
      return t.accountNumber.wrongLength(rule);
    }
    return null;
  },
};

export const FIELD_ORDER: RecipientField[] = ["name", "bank", "account_number"];

export function validateRecipient(recipient: Recipient, context: { target: string }) {
  const errors: RecipientErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validators[field](recipient[field], context);
    if (message) errors[field] = message;
  }
  return errors;
}
