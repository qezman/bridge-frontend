import { useEffect, type ReactNode } from "react";
import { ChevronLeft, Clock } from "lucide-react";
import { navigate } from "../../lib/router";
import { useStore } from "../../lib/store";
import { groupDigits } from "../../lib/format";
import { idempotencyKeyFor, resetSendFlow, toPayload } from "../../state/send-flow";
import { isSendingPaused, serviceStore } from "../../state/service-status";
import { cacheTransfer } from "../../state/transfer-cache";
import { strings } from "../../content/strings";
import { useScreen } from "../../hooks/useScreen";
import { useSubmitTransfer } from "../../hooks/useSubmitTransfer";
import { Amount } from "../../components/Amount";
import { Button } from "../../components/Button";
import { Notice } from "../../components/Notice";
import { Stepper } from "../../components/Stepper";
import {
  Card,
  CardBody,
  CardHeader,
  Fact,
  Facts,
  Screen,
  ScreenHeader,
  ScreenTitle,
} from "../../components/Layout";
import { ReadOnlyNotice, READ_ONLY_NOTICE_ID } from "./ReadOnlyNotice";
import { SubmitRecovery } from "./SubmitRecovery";
import { useSendQuote } from "./useSendQuote";
import { validateRecipient } from "./validate-recipient";

const t = strings.review;

interface SummaryCardProps {
  title: string;
  editLabel: string;
  editTo: string;
  children: ReactNode;
}

function SummaryCard({ title, editLabel, editTo, children }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader
        title={title}
        action={
          <Button variant="ghost" to={editTo} aria-label={editLabel}>
            {strings.common.edit}
          </Button>
        }
      />
      <CardBody>{children}</CardBody>
    </Card>
  );
}

// Step 3 of 3: one primary action that names exactly what will happen
export function ReviewStep() {
  const headingRef = useScreen(strings.stepper.steps[2]);
  const quoteState = useSendQuote();
  const paused = useStore(serviceStore, isSendingPaused);

  const submission = useSubmitTransfer({
    onSuccess: (transfer) => {
      cacheTransfer(transfer);
      resetSendFlow();
      navigate(`/track/${transfer.id}`, { replace: true });
    },
  });
  const { phase } = submission;

  const incomplete =
    quoteState.ready &&
    (quoteState.amountIssue !== null ||
      Object.keys(validateRecipient(quoteState.flow.recipient, quoteState.flow)).length > 0);
  const leaving = incomplete && phase === "idle";

  useEffect(() => {
    if (leaving) navigate("/", { replace: true });
  }, [leaving]);

  if (!quoteState.ready || leaving) return null;

  const { flow, quote, labels } = quoteState;
  const recovering =
    (phase === "sending" && submission.attempt > 0) || phase === "waiting" || phase === "stalled";
  const summary = strings.recipient.summary({ amount: labels.amount, receives: labels.receives });

  if (recovering) {
    return (
      <Screen>
        <SubmitRecovery submission={submission} summary={summary} headingRef={headingRef} />
      </Screen>
    );
  }

  const handleSend = () => {
    const payload = toPayload(flow);
    submission.submit(payload, idempotencyKeyFor(payload));
  };

  return (
    <Screen>
      <Button
        variant="ghost"
        icon={ChevronLeft}
        to="/send/recipient"
        className="-mb-2 -ml-3 self-start"
      >
        {strings.common.back}
      </Button>

      <ScreenHeader>
        <Stepper step={3} />
        <ScreenTitle ref={headingRef}>{t.title}</ScreenTitle>
      </ScreenHeader>

      <ReadOnlyNotice />

      {phase === "failed" && (
        <Notice tone="error" role="alert" title={strings.recovery.errorTitle}>
          {strings.recovery.errorBody}
        </Notice>
      )}

      <SummaryCard title={t.amountHeading} editLabel={t.editAmount} editTo="/">
        <Facts numeric>
          <Fact label={t.youSend}>{labels.amount}</Fact>
          <Fact label={t.fee}>{labels.fee}</Fact>
          <Fact label={t.converted}>{labels.converted}</Fact>
          <Fact label={t.rate}>
            {t.rateValue({ source: flow.source, rate: labels.rate, target: flow.target })}
          </Fact>
        </Facts>
        <div className="flex flex-col gap-1 pt-4">
          <span className="text-ink-soft">{t.theyReceive}</span>
          <Amount minor={quote.recipientReceives} currency={flow.target} size="lg" tone="receive" />
        </div>
      </SummaryCard>

      <SummaryCard title={t.recipientHeading} editLabel={t.editRecipient} editTo="/send/recipient">
        <Facts>
          <Fact label={t.name}>{flow.recipient.name.trim()}</Fact>
          <Fact label={t.bank}>{flow.recipient.bank}</Fact>
          <Fact label={t.accountNumber} numeric>
            {groupDigits(flow.recipient.account_number)}
          </Fact>
        </Facts>
      </SummaryCard>

      <p className="flex gap-3 text-sm text-ink-soft">
        <Clock className="mt-0.5 text-accent-text" size={18} aria-hidden="true" />
        <span>{t.arrival}</span>
      </p>

      <Button
        size="lg"
        block
        loading={phase === "sending"}
        disabled={paused}
        aria-describedby={paused ? READ_ONLY_NOTICE_ID : undefined}
        onClick={handleSend}
      >
        {phase === "sending" ? t.sending : t.send(labels.amount)}
      </Button>
    </Screen>
  );
}
