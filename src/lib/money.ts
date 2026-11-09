// Money is always an integer in minor units; every supported currency has two decimals
const LOCALE = "en-GB";
export const MINOR_DIGITS = 2;
const FACTOR = 10 ** MINOR_DIGITS;

const amountFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: MINOR_DIGITS,
  maximumFractionDigits: MINOR_DIGITS,
});

const rateFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 4 });

// 19032000 -> "190,320.00"
export const formatMinorNumber = (minor: number) => amountFormat.format(minor / FACTOR);

// 10000, "GBP" -> "100.00 GBP"
export const formatMoney = (minor: number, currency: string) =>
  `${formatMinorNumber(minor)} ${currency}`;

// "1950" -> "1,950"
export const formatRate = (rate: string) => rateFormat.format(Number(rate));

// Digits, one dot, at most two decimals; typed commas are dropped
export function sanitizeAmountInput(text: string) {
  const cleaned = text.replace(/,/g, "").replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = cleaned.split(".");
  const trimmedWhole = whole.replace(/^0+(?=\d)/, "").slice(0, 9);
  if (rest.length === 0) return trimmedWhole;
  return `${trimmedWhole || "0"}.${rest.join("").slice(0, MINOR_DIGITS)}`;
}

// "100.5" -> 10050, parsed from the string, never through a float
export function parseAmountToMinor(text: string) {
  if (!text || text === ".") return null;
  const [whole = "0", fraction = ""] = text.split(".");
  return Number(whole || 0) * FACTOR + Number(fraction.padEnd(MINOR_DIGITS, "0"));
}

// 10050 -> "100.50"
export const minorToInput = (minor: number) => (minor / FACTOR).toFixed(MINOR_DIGITS);

export function formatAmountInput(text: string) {
  const minor = parseAmountToMinor(text);
  return minor === null ? "" : formatMinorNumber(minor);
}
