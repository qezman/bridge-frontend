import { ChevronDown } from "lucide-react";

const names = new Intl.DisplayNames(["en-GB"], { type: "currency" });
const currencyName = (code: string) => names.of(code) ?? code;

interface CurrencySelectProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (code: string) => void;
}

// A native select, so phones open their own picker, dressed as a compact pill
export function CurrencySelect({ id, label, value, options, onChange }: CurrencySelectProps) {
  return (
    <div className="group relative shrink-0 rounded-pill">
      <span
        className="inline-flex min-h-tap items-center gap-1 rounded-pill bg-surface-sunken pr-3 pl-4 font-display text-md font-[650] transition-colors duration-150 ease-standard group-focus-within:outline-3 group-focus-within:outline-offset-2 group-focus-within:outline-focus group-hover:bg-line"
        aria-hidden="true"
      >
        {value}
        <ChevronDown size={18} />
      </span>
      <select
        id={id}
        className="absolute inset-0 size-full cursor-pointer text-[16px] opacity-0"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((code) => (
          <option key={code} value={code}>
            {`${code}, ${currencyName(code)}`}
          </option>
        ))}
      </select>
    </div>
  );
}
