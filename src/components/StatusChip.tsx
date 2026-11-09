import { Check, Clock, type LucideIcon } from "lucide-react";
import { strings } from "../content/strings";
import type { TransferStatus } from "../types/api";
import { cx } from "../lib/cx";

// Status reads from label and icon, never colour alone; only "Delivered" is coloured
const ICONS: Partial<Record<TransferStatus, LucideIcon>> = { pending: Clock, completed: Check };

export function StatusChip({ status }: { status: TransferStatus }) {
  const Icon = ICONS[status];
  return (
    <span
      className={cx(
        "inline-flex min-h-7 items-center gap-1.5 rounded-pill pr-3 pl-2.5 text-xs font-bold whitespace-nowrap",
        status === "completed" ? "bg-success-soft text-success-text" : "bg-surface-sunken text-ink",
      )}
    >
      {Icon ? (
        <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <span
          className="relative mx-[3px] size-2 rounded-full bg-accent after:absolute after:inset-0 after:animate-ping-soft after:rounded-full after:bg-inherit"
          aria-hidden="true"
        />
      )}
      {strings.chips[status]}
    </span>
  );
}
