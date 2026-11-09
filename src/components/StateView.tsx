import type { ReactNode, Ref } from "react";
import type { LucideIcon } from "lucide-react";
import { cx } from "../lib/cx";

type Tone = "neutral" | "warning";

const ICON_TONES: Record<Tone, string> = {
  neutral: "bg-surface-sunken text-ink-soft",
  warning: "bg-warning-soft text-warning-text",
};

interface StateViewProps {
  icon?: LucideIcon;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  tone?: Tone;
  level?: 1 | 2;
  headingRef?: Ref<HTMLHeadingElement>;
}

// Empty, error and not-found states: what happened, what to do, one action
export function StateView({
  icon: Icon,
  title,
  children,
  actions,
  tone = "neutral",
  level = 1,
  headingRef,
}: StateViewProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="flex flex-col items-start gap-3 py-8">
      {Icon && (
        <span
          className={cx("mb-2 grid size-14 place-items-center rounded-full", ICON_TONES[tone])}
          aria-hidden="true"
        >
          <Icon size={28} />
        </span>
      )}
      <Heading className="text-title-md" ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
        {title}
      </Heading>
      {children && <p className="max-w-[34ch] text-ink-soft">{children}</p>}
      {actions && <div className="mt-3 flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
