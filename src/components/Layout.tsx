import type { FormEvent, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

interface ScreenProps {
  wide?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  className?: string;
  children: ReactNode;
}

// A single centred column; renders a form when given onSubmit
export function Screen({ wide = false, onSubmit, className, children }: ScreenProps) {
  const classes = cx(
    "mx-auto flex flex-col gap-6 md:gap-8",
    wide ? "max-w-wide" : "max-w-content",
    className,
  );
  if (onSubmit) {
    return (
      <form className={classes} onSubmit={onSubmit} noValidate>
        {children}
      </form>
    );
  }
  return <div className={classes}>{children}</div>;
}

export function ScreenHeader({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-4">{children}</div>;
}

export function ScreenTitle({
  ref,
  children,
}: {
  ref?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  return (
    <h1 className="text-title-md" ref={ref} tabIndex={-1}>
      {children}
    </h1>
  );
}

export function ScreenNote({ children }: { children: ReactNode }) {
  return <p className="text-sm text-ink-soft">{children}</p>;
}

export function ScreenActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>;
}

export const CARD = "rounded-card border border-line bg-surface shadow-card";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx(CARD, className)}>{children}</section>;
}

export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-3 pr-3 pl-6">
      <h2 className="text-lg">{title}</h2>
      {action}
    </div>
  );
}

export function CardBody({ children }: { children: ReactNode }) {
  return <div className="px-6 pt-3 pb-6">{children}</div>;
}

export function Facts({ numeric = false, children }: { numeric?: boolean; children: ReactNode }) {
  return <dl className={cx("flex flex-col", numeric && "tabular-nums")}>{children}</dl>;
}

export function Fact({
  label,
  numeric = false,
  children,
}: {
  label: string;
  numeric?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-b-0 last:pb-0">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={cx("text-right font-bold wrap-anywhere", numeric && "tabular-nums")}>
        {children}
      </dd>
    </div>
  );
}
