import { Check } from "lucide-react";
import { strings } from "../content/strings";
import type { TransferStatus } from "../types/api";
import { cx } from "../lib/cx";

type StepState = "done" | "current" | "upcoming";

export interface TimelineStep {
  key: string;
  title: string;
  detail: string;
  meta?: string;
}

const CURRENT_INDEX: Record<TransferStatus, number> = { pending: 0, processing: 1, completed: 3 };

const stateFor = (index: number, status: TransferStatus): StepState => {
  const current = CURRENT_INDEX[status];
  if (index < current) return "done";
  return index === current ? "current" : "upcoming";
};

const RING =
  "after:absolute after:-inset-0.5 after:rounded-full after:border-2 after:border-accent";

// Current step: a dot with a soft halo
const MARKER: Record<StepState, string> = {
  done: "border-accent bg-accent",
  current: cx(
    "border-accent bg-surface before:absolute before:inset-1.5 before:rounded-full before:bg-accent after:animate-halo",
    RING,
  ),
  upcoming: "border-line-strong bg-surface",
};

interface TimelineProps {
  status: TransferStatus;
  steps: TimelineStep[];
  celebrate?: boolean;
}

// The line below the current step shows movement without pretending to know a percentage
export function Timeline({ status, steps, celebrate = false }: TimelineProps) {
  return (
    <ol role="list">
      {steps.map((step, index) => {
        const state = stateFor(index, status);
        const isLast = index === steps.length - 1;
        const arriving = celebrate && isLast;
        return (
          <li
            key={step.key}
            className="relative grid grid-cols-[28px_1fr_auto] gap-x-4 pb-6 last:pb-0"
          >
            <span
              className={cx(
                "relative z-1 grid size-7 place-items-center rounded-full border-2 text-accent-ink transition-[background-color,border-color] duration-250 ease-out",
                MARKER[state],
                arriving && cx("animate-pop after:animate-halo-once", RING),
              )}
              aria-hidden="true"
            >
              {state === "done" && (
                <Check className={cx(arriving && "check-draw")} size={16} strokeWidth={3} />
              )}
            </span>
            {!isLast && (
              <span
                className={cx(
                  "absolute top-[30px] bottom-0.5 left-[13px] w-0.5 overflow-hidden rounded-pill",
                  state === "done" ? "bg-accent" : "bg-line",
                )}
                aria-hidden="true"
              >
                {state === "current" && (
                  <span className="absolute inset-0 animate-flow bg-linear-to-b from-transparent via-accent to-transparent" />
                )}
              </span>
            )}
            <div className="flex flex-col gap-0.5 pt-0.5">
              <p className={cx("font-bold", state === "upcoming" && "text-ink-soft")}>
                {step.title}
                <span className="sr-only">, {strings.status.stepState[state]}</span>
              </p>
              <p className="text-sm text-ink-soft">{step.detail}</p>
            </div>
            {step.meta && (
              <span className="pt-[3px] text-sm text-ink-soft tabular-nums">{step.meta}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
