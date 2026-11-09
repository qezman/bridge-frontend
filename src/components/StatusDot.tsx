import type { ServiceTone } from "../state/service-status";
import { cx } from "../lib/cx";

const TONES: Record<ServiceTone, string> = {
  ok: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  unknown: "bg-neutral-dot",
};

export function StatusDot({ tone, className }: { tone: ServiceTone; className?: string }) {
  return (
    <span
      className={cx("relative size-2 shrink-0 rounded-full", TONES[tone], className)}
      aria-hidden="true"
    />
  );
}
