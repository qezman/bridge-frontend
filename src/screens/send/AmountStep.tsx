import {
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { CloudOff } from "lucide-react";
import { navigate } from "../../lib/router";
import {
  formatAmountInput,
  formatMinorNumber,
  formatMoney,
  sanitizeAmountInput,
} from "../../lib/money";
import { sourceCurrencies, targetCurrencies, type AmountIssue } from "../../lib/pricing";
import { fitStyle } from "../../lib/fit";
import { isMovingToField } from "../../lib/focus";
import { updateSendFlow } from "../../state/send-flow";
import { strings } from "../../content/strings";
import { useScreen } from "../../hooks/useScreen";
import { Button } from "../../components/Button";
import { CurrencySelect } from "../../components/CurrencySelect";
import { Stepper } from "../../components/Stepper";
import { StateView } from "../../components/StateView";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton";
import { ReadOnlyNotice } from "./ReadOnlyNotice";
import { useSendQuote, type ReadyQuote } from "./useSendQuote";
import { cx } from "../../lib/cx";
import { Screen, ScreenHeader, ScreenNote, ScreenTitle } from "../../components/Layout";

const t = strings.amount;

// The fee sits between the two amounts so it can't be missed
const QUOTE_CARD = "overflow-hidden rounded-card border bg-surface shadow-card";
const SECTION = "flex flex-col gap-2 px-6 pt-6 pb-4";
const LABEL = "text-sm font-bold text-ink-soft";
const LINE = "@container flex min-h-14 items-center justify-between gap-3";
const BAND = "border-y border-line bg-surface-sunken px-6 py-3 text-sm font-bold";

export function amountIssueMessage(issue: AmountIssue | null, currency: string) {
  if (!issue) return null;
  if (issue.kind === "empty") return t.errors.empty;
  const limit = formatMoney(issue.limit, currency);
  return issue.kind === "belowMin" ? t.errors.belowMin(limit) : t.errors.aboveMax(limit);
}

function AmountSkeleton() {
  return (
    <SkeletonGroup className={cx(QUOTE_CARD, "border-line")}>
      <div className={SECTION}>
        <Skeleton width="5rem" height="0.9rem" />
        <Skeleton width="60%" height="3rem" />
      </div>
      <div className={BAND}>
        <Skeleton width="80%" height="0.9rem" />
      </div>
      <div className={SECTION}>
        <Skeleton width="6rem" height="0.9rem" />
        <Skeleton width="50%" height="2rem" />
      </div>
    </SkeletonGroup>
  );
}

interface QuoteCardProps {
  quoteState: ReadyQuote;
  error: string | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
}

function QuoteCard({ quoteState, error, inputRef, onBlur }: QuoteCardProps) {
  const { flow, snapshot, quote, labels } = quoteState;
  const [editing, setEditing] = useState(false);
  const shownAmount = editing ? flow.amountText : formatAmountInput(flow.amountText);
  const receives = formatMinorNumber(quote.recipientReceives);

  // Editing shows the plain number, selected so typing replaces it instead of appending
  useLayoutEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing, inputRef]);

  const changeSource = (source: string) => {
    const targets = targetCurrencies(snapshot, source);
    const target = targets.includes(flow.target) ? flow.target : (targets[0] ?? flow.target);
    updateSendFlow({ source, target });
  };

  // Banks differ by country, so a new destination clears the chosen bank
  const changeTarget = (target: string) =>
    updateSendFlow({ target, recipient: { ...flow.recipient, bank: "", account_number: "" } });

  return (
    <div
      className={cx(
        QUOTE_CARD,
        "transition-colors duration-150 ease-standard has-[input:focus]:ring-3 has-[input:focus]:ring-focus/25",
        error ? "border-error" : "border-line",
        "has-[input:focus]:border-focus",
      )}
    >
      <div className={SECTION}>
        <label className={LABEL} htmlFor="amount">
          {t.youSend}
        </label>
        <div className={LINE}>
          <input
            id="amount"
            ref={inputRef}
            className="amount-fit-xl w-full min-w-0 border-0 bg-transparent p-0 font-display leading-[1.1] font-bold tracking-tight text-ink tabular-nums placeholder:text-ink-faint focus:outline-none"
            style={fitStyle(shownAmount)}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={shownAmount}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "amount-error quote-terms" : "quote-terms"}
            onFocus={() => setEditing(true)}
            onBlur={(event) => {
              setEditing(false);
              onBlur(event);
            }}
            onChange={(event) =>
              updateSendFlow({ amountText: sanitizeAmountInput(event.target.value) })
            }
          />
          <CurrencySelect
            id="source-currency"
            label={t.sendCurrencyLabel}
            value={flow.source}
            options={sourceCurrencies(snapshot)}
            onChange={changeSource}
          />
        </div>
        {error && (
          <p className="text-sm text-error-text" id="amount-error">
            {error}
          </p>
        )}
      </div>

      <p className={cx(BAND, "tabular-nums *:whitespace-nowrap")} id="quote-terms">
        <span>{t.rateLine({ source: flow.source, rate: labels.rate, target: flow.target })}</span>{" "}
        <span>{t.feeLine(labels.fee)}</span>
      </p>

      <div className={SECTION}>
        <p className={LABEL} id="receive-label">
          {t.theyReceive}
        </p>
        <div className={LINE}>
          <output
            className="amount-fit-lg min-w-0 font-display leading-[1.1] font-bold tracking-tight whitespace-nowrap text-accent-text"
            style={fitStyle(receives)}
            htmlFor="amount source-currency target-currency"
            aria-labelledby="receive-label"
          >
            <span className="tabular-nums">{receives}</span>
          </output>
          <CurrencySelect
            id="target-currency"
            label={t.receiveCurrencyLabel}
            value={flow.target}
            options={targetCurrencies(snapshot, flow.source)}
            onChange={changeTarget}
          />
        </div>
      </div>
    </div>
  );
}

// Step 1 of 3: the fee and rate are visible before the person continues
export function AmountStep() {
  const headingRef = useScreen(strings.stepper.steps[0]);
  const quoteState = useSendQuote();
  const [showErrors, setShowErrors] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { rates } = quoteState;

  const error =
    quoteState.ready && showErrors
      ? amountIssueMessage(quoteState.amountIssue, quoteState.flow.source)
      : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quoteState.ready) return;
    setShowErrors(true);
    if (quoteState.amountIssue) {
      inputRef.current?.focus();
      return;
    }
    navigate("/send/recipient");
  };

  let body: ReactNode;
  if (quoteState.ready) {
    body = (
      <>
        <QuoteCard
          quoteState={quoteState}
          error={error}
          inputRef={inputRef}
          onBlur={(event) => isMovingToField(event) && setShowErrors(true)}
        />
        <ScreenNote>{t.feeExplainer(quoteState.labels.amount)}</ScreenNote>
        <Button type="submit" size="lg" block>
          {strings.common.continue}
        </Button>
      </>
    );
  } else if (rates.status === "error") {
    body = (
      <StateView
        icon={CloudOff}
        level={2}
        title={t.ratesErrorTitle}
        actions={<Button onClick={rates.retry}>{strings.common.tryAgain}</Button>}
      >
        {t.ratesErrorBody}
      </StateView>
    );
  } else {
    body = <AmountSkeleton />;
  }

  return (
    <Screen onSubmit={handleSubmit}>
      <ScreenHeader>
        <Stepper step={1} />
        <ScreenTitle ref={headingRef}>{t.title}</ScreenTitle>
      </ScreenHeader>
      <ReadOnlyNotice />
      {body}
    </Screen>
  );
}
