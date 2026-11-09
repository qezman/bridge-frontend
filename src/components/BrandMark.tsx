// An arch over a deck: a bridge in two strokes
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <svg
        className="fill-none stroke-accent stroke-[2.75] [stroke-linecap:round]"
        viewBox="0 0 28 28"
        width="28"
        height="28"
        aria-hidden="true"
      >
        <path d="M5 21v-5a9 9 0 0 1 18 0v5" />
        <path d="M2.5 21h23" />
      </svg>
      <span className="font-display text-title-sm font-[750] tracking-tight">Bridge</span>
    </span>
  );
}
