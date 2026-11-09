import { useEffect, useState, type FocusEvent, type FormEvent } from "react";
import { ChevronLeft } from "lucide-react";
import { navigate } from "../../lib/router";
import { updateRecipient } from "../../state/send-flow";
import { corridorFor } from "../../data/corridors";
import { isMovingToField } from "../../lib/focus";
import { strings } from "../../content/strings";
import { useScreen } from "../../hooks/useScreen";
import { Button } from "../../components/Button";
import { Combobox } from "../../components/Combobox";
import { Field, TextInput } from "../../components/Field";
import { Stepper } from "../../components/Stepper";
import { Screen, ScreenHeader, ScreenTitle } from "../../components/Layout";
import { ReadOnlyNotice } from "./ReadOnlyNotice";
import { useSendQuote } from "./useSendQuote";
import { FIELD_ORDER, validateRecipient, type RecipientField } from "./validate-recipient";

const t = strings.recipient;

// Step 2 of 3: errors show when a field is left or on submit, never mid-typing
export function RecipientStep() {
  const headingRef = useScreen(strings.stepper.steps[1]);
  const quoteState = useSendQuote();
  const [touched, setTouched] = useState<Partial<Record<RecipientField, boolean>>>({});
  const needsAmount = quoteState.ready && quoteState.amountIssue !== null;

  // Arriving without a valid amount (a refresh, a deep link) starts over
  useEffect(() => {
    if (needsAmount) navigate("/", { replace: true });
  }, [needsAmount]);

  if (!quoteState.ready || needsAmount) return null;

  const { flow, labels } = quoteState;
  const corridor = corridorFor(flow.target);
  const errors = validateRecipient(flow.recipient, { target: flow.target });
  const errorFor = (field: RecipientField) => (touched[field] ? errors[field] : undefined);
  const touch = (field: RecipientField) => (event: FocusEvent) => {
    if (isMovingToField(event)) setTouched((s) => ({ ...s, [field]: true }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, bank: true, account_number: true });
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(`recipient-${firstInvalid}`)?.focus();
      return;
    }
    navigate("/send/review");
  };

  return (
    <Screen onSubmit={handleSubmit}>
      <Button variant="ghost" icon={ChevronLeft} to="/" className="-mb-2 -ml-3 self-start">
        {strings.common.back}
      </Button>

      <ScreenHeader>
        <Stepper step={2} />
        <ScreenTitle ref={headingRef}>{t.title}</ScreenTitle>
      </ScreenHeader>

      <ReadOnlyNotice />

      <div className="flex items-center justify-between gap-3 rounded-control bg-surface-sunken py-3 pr-2 pl-4 text-sm">
        <p className="font-bold tabular-nums">
          {t.summary({ amount: labels.amount, receives: labels.receives })}
        </p>
        <Button variant="ghost" to="/" aria-label={t.editAmount}>
          {strings.common.edit}
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        <Field id="recipient-name" label={t.name.label} hint={t.name.hint} error={errorFor("name")}>
          {(control) => (
            <TextInput
              {...control}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              value={flow.recipient.name}
              onChange={(event) => updateRecipient({ name: event.target.value })}
              onBlur={touch("name")}
            />
          )}
        </Field>

        <Field id="recipient-bank" label={t.bank.label} error={errorFor("bank")}>
          {(control) => (
            <Combobox
              {...control}
              options={corridor.banks}
              value={flow.recipient.bank}
              placeholder={t.bank.placeholder}
              listLabel={t.bank.label}
              noMatchText={t.bank.noMatch}
              countText={t.bank.resultsCount}
              onChange={(bank) => updateRecipient({ bank })}
              onBlur={touch("bank")}
            />
          )}
        </Field>

        <Field
          id="recipient-account_number"
          label={t.accountNumber.label}
          hint={t.accountNumber.hint(corridor.account)}
          error={errorFor("account_number")}
        >
          {(control) => (
            <TextInput
              {...control}
              className="tabular-nums"
              inputMode="numeric"
              autoComplete="off"
              maxLength={corridor.account.max + 4}
              value={flow.recipient.account_number}
              onChange={(event) =>
                updateRecipient({ account_number: event.target.value.replace(/\s/g, "") })
              }
              onBlur={touch("account_number")}
            />
          )}
        </Field>
      </div>

      <Button type="submit" size="lg" block>
        {t.submit}
      </Button>
    </Screen>
  );
}
