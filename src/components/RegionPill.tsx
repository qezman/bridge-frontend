import { useStore } from "../lib/store";
import { dbTone, serviceStore } from "../state/service-status";
import { strings } from "../content/strings";
import { cx } from "../lib/cx";
import { StatusDot } from "./StatusDot";

// Keyed on the switch count, so the pill animates once each time the region moves
export function RegionPill({ onOpen }: { onOpen: () => void }) {
  const { region, db, switches } = useStore(serviceStore);
  return (
    <button
      type="button"
      className="inline-flex min-h-tap items-center rounded-pill border border-line bg-surface px-3 text-xs font-bold whitespace-nowrap text-ink-soft transition-colors duration-150 ease-standard hover:bg-surface-sunken"
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <span
        key={switches}
        className={cx("inline-flex items-center gap-2", switches > 0 && "animate-beat")}
      >
        <StatusDot
          tone={dbTone(db)}
          className={cx(
            switches > 0 &&
              "after:absolute after:inset-0 after:animate-ring-once after:rounded-full after:bg-inherit",
          )}
        />
        <span>
          <span className="max-[359px]:sr-only">{strings.region.pillPrefix} </span>
          <span className="text-ink">{region ?? strings.region.unknown}</span>
          <span className="sr-only">
            . {strings.region.sendingLabel}: {strings.region.sending[db]}
          </span>
        </span>
      </span>
    </button>
  );
}
