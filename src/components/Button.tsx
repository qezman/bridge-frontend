import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { Link } from "../lib/router";
import { cx } from "../lib/cx";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

type ButtonProps = Omit<HTMLAttributes<HTMLElement>, "onClick"> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  to?: string;
  type?: "button" | "submit";
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children: ReactNode;
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-pill border-[1.5px] font-text leading-none font-bold whitespace-nowrap no-underline transition-[background-color,border-color,transform] duration-150 ease-standard [-webkit-tap-highlight-color:transparent] active:not-aria-disabled:scale-98 aria-busy:cursor-progress aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-surface-sunken aria-disabled:text-ink-faint";

const VARIANTS: Record<Variant, string> = {
  primary: "border-transparent bg-accent text-accent-ink hover:not-aria-disabled:bg-accent-hover",
  secondary: "border-line-strong bg-transparent text-ink hover:not-aria-disabled:bg-surface-sunken",
  ghost:
    "border-transparent bg-transparent text-accent-text hover:not-aria-disabled:bg-surface-sunken",
};

const SIZES: Record<Size, string> = {
  md: "min-h-tap text-md",
  lg: "min-h-14 text-lg",
};

const padding = (variant: Variant, size: Size) =>
  variant === "ghost" ? "px-3" : size === "lg" ? "px-8" : "px-6";

// One button for the app; `to` renders a link, and disabled uses aria-disabled so it stays focusable
export function Button({
  variant = "primary",
  size = "md",
  block = false,
  icon: Icon,
  loading = false,
  disabled = false,
  to,
  type = "button",
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const classes = cx(
    BASE,
    VARIANTS[variant],
    SIZES[size],
    padding(variant, size),
    block && "w-full",
    className,
  );

  const content = (
    <>
      {loading ? (
        <LoaderCircle className="animate-spinner" size={20} aria-hidden="true" />
      ) : (
        Icon && <Icon size={20} aria-hidden="true" />
      )}
      <span className="truncate">{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick} {...props}>
        {content}
      </Link>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      className={classes}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...props}
    >
      {content}
    </button>
  );
}
