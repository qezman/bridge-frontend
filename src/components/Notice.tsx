import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, CirclePause, Info, type LucideIcon } from "lucide-react";
import { cx } from "../lib/cx";

type NoticeTone = "info" | "warning" | "error" | "success";

const TONES: Record<NoticeTone, { icon: LucideIcon; box: string; iconColor?: string }> = {
  info: { icon: Info, box: "border-line bg-surface", iconColor: "text-ink-soft" },
  warning: { icon: CirclePause, box: "border-warning-line bg-warning-soft text-warning-text" },
  error: { icon: CircleAlert, box: "border-error-line bg-error-soft text-error-text" },
  success: { icon: CircleCheck, box: "border-transparent bg-success-soft text-success-text" },
};

interface NoticeProps {
  tone?: NoticeTone;
  icon?: LucideIcon;
  title?: string;
  children?: ReactNode;
  id?: string;
  role?: "status" | "alert";
}

// Inline message; role="alert" only for problems the person must act on
export function Notice({ tone = "info", icon, title, children, id, role }: NoticeProps) {
  const { icon: toneIcon, box, iconColor } = TONES[tone];
  const Icon = icon ?? toneIcon;
  return (
    <div id={id} role={role} className={cx("flex gap-3 rounded-control border p-4 text-sm", box)}>
      <Icon className={cx("mt-px", iconColor)} size={20} aria-hidden="true" />
      <div className="flex flex-col gap-1">
        {title && <p className="text-md font-bold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
