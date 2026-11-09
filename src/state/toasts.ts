import type { LucideIcon } from "lucide-react";
import { createStore } from "../lib/store";

const DEFAULT_DURATION_MS = 6_000;
const MAX_VISIBLE = 3;

export type ToastTone = "neutral" | "success";

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  icon?: LucideIcon;
}

let nextId = 1;

export const toastStore = createStore<Toast[]>([]);

export function dismissToast(id: number) {
  toastStore.set((toasts) => toasts.filter((toast) => toast.id !== id));
}

export function showToast(
  message: string,
  {
    tone = "neutral",
    icon,
    duration = DEFAULT_DURATION_MS,
  }: { tone?: ToastTone; icon?: LucideIcon; duration?: number } = {},
) {
  const id = nextId++;
  toastStore.set((toasts) => [...toasts.slice(-(MAX_VISIBLE - 1)), { id, message, tone, icon }]);
  setTimeout(() => dismissToast(id), duration);
  return id;
}
