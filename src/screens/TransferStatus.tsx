import { useEffect, useRef, useState } from "react";
import { CloudOff, SearchX } from "lucide-react";
import { api, isNotFoundError } from "../lib/api";
import { formatMoney, formatRate } from "../lib/money";
import { firstName, formatTime, formatWhen, maskAccount, transferReference } from "../lib/format";
import { cachedTransfer } from "../state/transfer-cache";
import { strings } from "../content/strings";
import type { Transfer, TransferStatus as Status } from "../types/api";
import { usePolling } from "../hooks/usePolling";
import { useScreen } from "../hooks/useScreen";
import { Amount } from "../components/Amount";
import { Button } from "../components/Button";
import { CopyButton } from "../components/CopyButton";
import { Notice } from "../components/Notice";
import { Skeleton, SkeletonGroup } from "../components/Skeleton";
import { StateView } from "../components/StateView";
import { Timeline, type TimelineStep } from "../components/Timeline";
import {
  Card,
  CardBody,
  CardHeader,
  Fact,
  Facts,
  Screen,
  ScreenActions,
  ScreenNote,
} from "../components/Layout";

const t = strings.status;

const rateText = (transfer: Transfer) =>
  `1 ${transfer.source_currency} = ${formatRate(transfer.fx_rate)} ${transfer.target_currency}`;

function timelineSteps(transfer: Transfer): TimelineStep[] {
  const name = firstName(transfer.recipient.name);
  return [
    {
      key: "sent",
      title: t.steps.sent.title,
      detail: t.steps.sent.detail(formatMoney(transfer.amount, transfer.source_currency)),
      meta: formatTime(transfer.created_at),
    },
    {
      key: "processing",
      title: t.steps.processing.title,
      detail: t.steps.processing.detail({ rate: rateText(transfer) }),
    },
    { key: "delivered", title: t.steps.delivered.title, detail: t.steps.delivered.detail(name) },
  ];
}

function headlineFor(transfer: Transfer) {
  const name = firstName(transfer.recipient.name);
  const { status, recipient } = transfer;
  if (status === "pending") return { title: t.headline.pending, body: t.body.pending };
  if (status === "processing") {
    return { title: t.headline.processing(name), body: t.body.processing(recipient.bank) };
  }
  return {
    title: t.headline.completed(name),
    body: t.body.completed({ name, bank: recipient.bank }),
  };
}

// Announces status changes, and plays the arrival moment only if it happens while watching
function useStatusChange(status: Status | undefined) {
  const previous = useRef(status);
  const [change, setChange] = useState({ announce: "", celebrate: false });

  useEffect(() => {
    if (!status || previous.current === status) return;
    const wasWatching = previous.current !== undefined;
    previous.current = status;
    if (wasWatching) {
      setChange({ announce: t.announce[status], celebrate: status === "completed" });
    }
  }, [status]);

  return change;
}

function StatusSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-3">
      <Skeleton width="8rem" height="1rem" />
      <Skeleton width="75%" height="3rem" />
      <Skeleton width="60%" height="1.75rem" />
      <Card className="mt-4 flex flex-col gap-6 p-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton width="28px" height="28px" shape="round" />
            <Skeleton width="55%" height="1rem" />
          </div>
        ))}
      </Card>
    </SkeletonGroup>
  );
}

function TransferDetails({ transfer }: { transfer: Transfer }) {
  const rows: [string, string][] = [
    [t.youSent, formatMoney(transfer.amount, transfer.source_currency)],
    [t.fee, formatMoney(transfer.fee, transfer.source_currency)],
    [t.rate, rateText(transfer)],
    [t.to, transfer.recipient.name],
    [t.bank, `${transfer.recipient.bank} ${maskAccount(transfer.recipient.account_number)}`],
    [t.sentAt, formatWhen(transfer.created_at)],
  ];
  return (
    <Card>
      <CardHeader title={t.detailsHeading} />
      <CardBody>
        <Facts numeric>
          {rows.map(([label, value]) => (
            <Fact key={label} label={label}>
              {value}
            </Fact>
          ))}
        </Facts>
      </CardBody>
    </Card>
  );
}

// The hero screen: answers "where is my money?" first, and keeps checking until it arrives
export function TransferStatus({ id }: { id: string }) {
  const transferPoll = usePolling((signal) => api.transfer(id, { signal }), {
    key: id,
    interval: 3_000,
    initialData: cachedTransfer(id),
    shouldStop: (transfer) => transfer.status === "completed",
    isFatal: isNotFoundError,
  });
  const transfer = transferPoll.data;
  const headline = transfer ? headlineFor(transfer) : null;
  const headingRef = useScreen(headline?.title ?? t.reference);
  const change = useStatusChange(transfer?.status);

  if (!transfer || !headline) {
    if (isNotFoundError(transferPoll.error)) {
      return (
        <Screen>
          <StateView
            icon={SearchX}
            title={t.notFoundTitle}
            headingRef={headingRef}
            actions={<Button to="/activity">{t.viewActivity}</Button>}
          >
            {t.notFoundBody}
          </StateView>
        </Screen>
      );
    }
    if (transferPoll.status === "error") {
      return (
        <Screen>
          <StateView
            icon={CloudOff}
            title={t.errorTitle}
            headingRef={headingRef}
            actions={<Button onClick={transferPoll.retry}>{strings.common.tryAgain}</Button>}
          >
            {t.errorBody}
          </StateView>
        </Screen>
      );
    }
    return (
      <Screen>
        <StatusSkeleton />
      </Screen>
    );
  }

  const completed = transfer.status === "completed";
  const pollTrouble = !completed && transferPoll.failures > 0;
  const reference = transferReference(transfer.id);

  return (
    <Screen>
      <div className="flex flex-col items-start gap-2">
        <p className="font-bold text-ink-soft">{t.receives(transfer.recipient.name)}</p>
        <Amount
          minor={transfer.recipient_receives}
          currency={transfer.target_currency}
          size="xl"
          tone="receive"
        />
        <h1 className="mt-3 text-title-md" ref={headingRef} tabIndex={-1}>
          {headline.title}
        </h1>
        <p className="max-w-[38ch] text-ink-soft">{headline.body}</p>
      </div>

      <p className="sr-only" aria-live="polite">
        {change.announce}
      </p>

      {pollTrouble && (
        <Notice tone="info" icon={CloudOff} role="status">
          {t.pollTrouble}
        </Notice>
      )}

      <Card className="p-6">
        <Timeline
          status={transfer.status}
          steps={timelineSteps(transfer)}
          celebrate={change.celebrate}
        />
      </Card>

      <div className="flex items-center justify-between gap-3 rounded-control border border-dashed border-line-strong py-3 pr-2 pl-6">
        <div>
          <p className="text-sm text-ink-soft">{t.reference}</p>
          <p className="font-display text-lg font-bold tracking-code tabular-nums">{reference}</p>
        </div>
        <CopyButton
          text={reference.replace(" ", "")}
          what={t.reference.toLowerCase()}
          copiedMessage={t.referenceCopied}
        />
      </div>

      <TransferDetails transfer={transfer} />

      <ScreenActions>
        <Button size="lg" block variant={completed ? "primary" : "secondary"} to="/">
          {t.sendAgain}
        </Button>
        <Button size="lg" block variant="ghost" to="/activity">
          {t.viewActivity}
        </Button>
      </ScreenActions>

      {!completed && <ScreenNote>{t.leaveNote}</ScreenNote>}
    </Screen>
  );
}
