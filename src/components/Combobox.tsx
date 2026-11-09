import { useEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { Check, Search } from "lucide-react";
import { cx } from "../lib/cx";
import { INPUT } from "./Field";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9& ]/g, "");

const findOption = (options: string[], text: string) =>
  options.find((option) => normalize(option) === normalize(text)) ?? null;

interface ComboboxProps {
  id: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  placeholder?: string;
  listLabel: string;
  noMatchText: (query: string) => string;
  countText: (count: number) => string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

// WAI-ARIA 1.2 combobox: type to filter, arrows to move, Enter to choose, Escape to close
export function Combobox({
  id,
  options,
  value,
  onChange,
  onBlur,
  placeholder,
  listLabel,
  noMatchText,
  countText,
  ...ariaProps
}: ComboboxProps) {
  const listId = `${id}-listbox`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => setQuery(value), [value]);

  const filtered = useMemo(() => {
    if (!query || query === value) return options;
    const needle = normalize(query);
    return options.filter((option) => normalize(option).includes(needle));
  }, [options, query, value]);

  const activeOption = open ? filtered[active] : undefined;

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    setOpen(true);
    setActive(Math.max(filtered.indexOf(value), 0));
  };

  const choose = (option: string) => {
    setQuery(option);
    onChange(option);
    setOpen(false);
    setActive(-1);
  };

  const handleInput = (text: string) => {
    setQuery(text);
    setOpen(true);
    setActive(0);
    if (value && text !== value) onChange("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) setActive((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        if (activeOption) {
          event.preventDefault();
          choose(activeOption);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        } else if (query) {
          setQuery("");
          onChange("");
        }
        break;
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setOpen(false);
    const exact = findOption(options, query);
    if (exact && exact !== value) choose(exact);
    onBlur?.(event);
  };

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-4 left-4 text-ink-faint"
        size={20}
        aria-hidden="true"
      />
      <input
        id={id}
        className={cx(INPUT, "pl-11")}
        role="combobox"
        type="text"
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={activeOption ? optionId(active) : undefined}
        placeholder={placeholder}
        value={query}
        onChange={(event) => handleInput(event.target.value)}
        onClick={() => !open && openList()}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        {...ariaProps}
      />

      <div
        className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-control border border-line bg-surface shadow-raised"
        hidden={!open}
      >
        <ul
          className="max-h-[min(18rem,42vh)] overflow-y-auto overscroll-contain p-2"
          id={listId}
          role="listbox"
          aria-label={listLabel}
          ref={listRef}
        >
          {filtered.map((option, index) => (
            <li
              key={option}
              id={optionId(index)}
              role="option"
              aria-selected={option === value}
              className={cx(
                "flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-small px-3 aria-selected:font-bold aria-selected:text-accent-text",
                index === active && "bg-surface-sunken",
              )}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              onMouseMove={() => setActive(index)}
            >
              <span>{option}</span>
              {option === value && <Check size={18} aria-hidden="true" />}
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="p-4 text-sm text-ink-soft">{noMatchText(query)}</p>}
      </div>

      <span className="sr-only" aria-live="polite">
        {open ? countText(filtered.length) : ""}
      </span>
    </div>
  );
}
