import { Server } from "lucide-react";
import { useStore } from "../lib/store";
import { dbTone, serviceStore } from "../state/service-status";
import { regionPlace } from "../data/regions";
import { strings } from "../content/strings";
import { cx } from "../lib/cx";
import { Sheet } from "./Sheet";
import { StatusDot } from "./StatusDot";

const NODE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border-[1.5px] px-3 text-xs font-bold";
const ROW = "flex justify-between gap-4 border-b border-line py-3 text-sm";

const describe = (region: string) => {
  const place = regionPlace(region);
  return place ? `${region} (${place})` : region;
};

// Plain-language explanation of multi-region failover
export function RegionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { region, homeRegion, db } = useStore(serviceStore);
  const moved = homeRegion && region && homeRegion !== region;

  return (
    <Sheet open={open} onClose={onClose} title={strings.region.sheetTitle}>
      <p className="max-w-[60ch] text-ink-soft">{strings.region.sheetBody}</p>

      <div
        className="grid grid-cols-[1fr_32px_1fr] items-center rounded-control bg-surface-sunken p-4"
        aria-hidden="true"
      >
        <span className={cx(NODE, "border-solid border-accent bg-surface text-ink")}>
          <Server className="text-accent-text" size={18} />
          {region ?? strings.region.unknown}
        </span>
        <span className="h-0.5 bg-[repeating-linear-gradient(to_right,var(--color-line-strong)_0_4px,transparent_4px_8px)]" />
        <span className={cx(NODE, "border-dashed border-line-strong text-ink-soft")}>
          <Server size={18} />
          {moved ? homeRegion : strings.region.standby}
        </span>
      </div>

      <dl className="flex flex-col border-t border-line">
        <div className={ROW}>
          <dt className="text-ink-soft">{strings.region.servingLabel}</dt>
          <dd className="text-right font-bold tabular-nums">
            {region ? describe(region) : strings.region.unknown}
          </dd>
        </div>
        <div className={ROW}>
          <dt className="text-ink-soft">{strings.region.sendingLabel}</dt>
          <dd className="inline-flex items-baseline gap-2 text-right font-bold">
            <StatusDot tone={dbTone(db)} className="-translate-y-px" />
            {strings.region.sending[db]}
          </dd>
        </div>
      </dl>

      <p className="text-xs text-ink-faint">{strings.region.demo}</p>
    </Sheet>
  );
}
