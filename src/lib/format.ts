import { strings } from "../content/strings";

const LOCALE = "en-GB";
const DAY_MS = 86_400_000;
const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// "Today, 10:42" / "Yesterday, 18:03" / "12 Oct, 09:15"
export function formatWhen(iso: string, now = new Date()) {
  const date = new Date(iso);
  const time = timeFormat.format(date);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS);
  if (days === 0) return strings.dates.today(time);
  if (days === 1) return strings.dates.yesterday(time);
  return strings.dates.other(dayFormat.format(date), time);
}

export const formatTime = (iso: string) => timeFormat.format(new Date(iso));

// "2F9D B7B3"
export const transferReference = (id: string) => {
  const short = id.replace(/-/g, "").slice(0, 8).toUpperCase();
  return `${short.slice(0, 4)} ${short.slice(4)}`;
};

// "0123456789" -> "0123 4567 89"
export const groupDigits = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, "$1 ");

// "••••6789"
export const maskAccount = (digits: string) => `••••${digits.slice(-4)}`;

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

export const initials = (fullName: string) =>
  fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
