import type { ReactNode } from "react";
import { CloudOff, Inbox, Send } from "lucide-react";
import { api } from "../lib/api";
import { Link } from "../lib/router";
import { formatMoney } from "../lib/money";
import { formatWhen, initials } from "../lib/format";
import { strings } from "../content/strings";
import type { Transfer } from "../types/api";
import { usePolling } from "../hooks/usePolling";
import { useScreen } from "../hooks/useScreen";
import { Amount } from "../components/Amount";
import { Button } from "../components/Button";
import { Skeleton, SkeletonGroup } from "../components/Skeleton";
import { StateView } from "../components/StateView";
import { StatusChip } from "../components/StatusChip";
import { CARD, Screen, ScreenTitle } from "../components/Layout";
import { cx } from "../lib/cx";

const t = strings.activity;

const LIST = cx(CARD, "flex flex-col divide-y divide-line overflow-hidden");
const ROW = "flex min-h-[76px] items-center gap-3 px-4 py-3";
const MAIN = "flex min-w-0 flex-1 flex-col gap-0.5";
const SIDE = "flex flex-col items-end gap-1";

function TransferRow({ transfer }: { transfer: Transfer }) {
  const when = formatWhen(transfer.created_at);
  const label = t.rowLabel({
    name: transfer.recipient.name,
    amount: formatMoney(transfer.amount, transfer.source_currency),
    status: strings.chips[transfer.status],
    date: when,
  });
  return (
    <li>
      <Link
        to={`/track/${transfer.id}`}
        className={cx(
          ROW,
          "text-inherit no-underline transition-colors duration-150 ease-standard hover:bg-surface-sunken focus-visible:-outline-offset-3",
        )}
        aria-label={label}
      >
        <span
          className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-sunken font-display text-sm font-bold"
          aria-hidden="true"
        >
          {initials(transfer.recipient.name)}
        </span>
        <span className={MAIN}>
          <span className="truncate font-bold">{transfer.recipient.name}</span>
          <span className="text-sm text-ink-soft tabular-nums">{when}</span>
        </span>
        <span className={SIDE}>
          <Amount minor={transfer.amount} currency={transfer.source_currency} size="md" nowrap />
          <StatusChip status={transfer.status} />
        </span>
      </Link>
    </li>
  );
}

function ActivitySkeleton() {
  return (
    <SkeletonGroup className={LIST}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={ROW}>
          <Skeleton width="44px" height="44px" shape="round" />
          <span className={MAIN}>
            <Skeleton width="9rem" height="1rem" />
            <Skeleton width="6rem" height="0.8rem" />
          </span>
          <span className={SIDE}>
            <Skeleton width="5.5rem" height="1.1rem" />
            <Skeleton width="4.5rem" height="1.5rem" shape="pill" />
          </span>
        </div>
      ))}
    </SkeletonGroup>
  );
}

const allSettled = (transfers: Transfer[]) =>
  transfers.every((transfer) => transfer.status === "completed");

// Keeps refreshing while any transfer is in flight, so chips reach "Delivered" on their own
export function Activity() {
  const headingRef = useScreen(t.title);
  const list = usePolling((signal) => api.transfers({ limit: 20, signal }), {
    key: "activity",
    interval: 5_000,
    shouldStop: allSettled,
  });

  let body: ReactNode;
  if (list.status === "error") {
    body = (
      <StateView
        icon={CloudOff}
        level={2}
        title={t.errorTitle}
        actions={<Button onClick={list.retry}>{strings.common.tryAgain}</Button>}
      >
        {t.errorBody}
      </StateView>
    );
  } else if (!list.data) {
    body = <ActivitySkeleton />;
  } else if (list.data.length === 0) {
    body = (
      <StateView
        icon={Inbox}
        level={2}
        title={t.emptyTitle}
        actions={
          <Button to="/" icon={Send}>
            {t.emptyAction}
          </Button>
        }
      >
        {t.emptyBody}
      </StateView>
    );
  } else {
    body = (
      <ul className={LIST} role="list" aria-label={t.listLabel}>
        {list.data.map((transfer) => (
          <TransferRow key={transfer.id} transfer={transfer} />
        ))}
      </ul>
    );
  }

  return (
    <Screen wide>
      <ScreenTitle ref={headingRef}>{t.title}</ScreenTitle>
      {body}
    </Screen>
  );
}
