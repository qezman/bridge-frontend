import type { HTMLAttributes } from "react";
import { formatMinorNumber } from "../lib/money";
import { cx } from "../lib/cx";

type AmountSize = "md" | "lg" | "xl";

type AmountProps = HTMLAttributes<HTMLSpanElement> & {
  minor: number;
  currency: string;
  size?: AmountSize;
  tone?: "default" | "receive";
  nowrap?: boolean;
};

const SIZES: Record<AmountSize, { value: string; code: string }> = {
  md: { value: "text-title-sm", code: "text-[0.75em]" },
  lg: { value: "text-amount-lg", code: "text-[0.5em]" },
  xl: { value: "text-amount-xl", code: "text-[0.5em]" },
};

// Big tabular digits with the currency code beside them; tone="receive" is what arrives
export function Amount({
  minor,
  currency,
  size = "lg",
  tone = "default",
  nowrap = false,
  className,
  ...props
}: AmountProps) {
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-x-[0.3em] font-display leading-[1.05] font-bold tracking-tight",
        nowrap ? "flex-nowrap whitespace-nowrap" : "flex-wrap",
        SIZES[size].value,
        className,
      )}
      {...props}
    >
      <span className={cx("tabular-nums", tone === "receive" && "text-accent-text")}>
        {formatMinorNumber(minor)}
      </span>
      <span className={cx("font-semibold tracking-normal text-ink-soft", SIZES[size].code)}>
        {" "}
        {currency}
      </span>
    </span>
  );
}
