import type { InputHTMLAttributes, ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cx } from "../lib/cx";

export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: (control: FieldControlProps) => ReactNode;
}

// 18px text: legible, and no zoom on iOS
export const INPUT =
  "min-h-[52px] w-full rounded-control border-[1.5px] border-line-strong bg-surface px-4 text-lg transition-[border-color,box-shadow] duration-150 ease-standard placeholder:text-ink-faint focus:ring-3 focus:outline-none focus:not-aria-invalid:border-focus focus:not-aria-invalid:ring-focus/30 aria-invalid:border-error aria-invalid:focus:ring-error/25";

// Label, hint, control and error wired for assistive tech; the control is a render prop
export function Field({ id, label, hint, error, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label className="font-bold" htmlFor={id}>
        {label}
      </label>
      {hint && (
        <p className="-mt-1 text-sm text-ink-soft" id={hintId}>
          {hint}
        </p>
      )}
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error && (
        <p className="flex items-start gap-2 text-sm text-error-text" id={errorId}>
          <CircleAlert className="mt-[0.15em]" size={16} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(INPUT, className)} {...props} />;
}
