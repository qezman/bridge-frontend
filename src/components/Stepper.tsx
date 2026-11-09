import { strings } from "../content/strings";
import { cx } from "../lib/cx";

export function Stepper({ step }: { step: number }) {
  const names = strings.stepper.steps;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold text-ink-soft">
        {strings.stepper.progress(step, names.length)}
        <span className="sr-only">, {names[step - 1]}</span>
      </p>
      <ol className="grid grid-cols-3 gap-1.5" role="list" aria-hidden="true">
        {names.map((name, index) => (
          <li
            key={name}
            className={cx(
              "h-1 rounded-pill transition-colors duration-250 ease-out",
              index < step ? "bg-accent" : "bg-line",
            )}
          />
        ))}
      </ol>
    </div>
  );
}
