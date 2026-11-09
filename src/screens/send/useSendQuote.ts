import { useStore } from "../../lib/store";
import { formatMoney, formatRate, parseAmountToMinor } from "../../lib/money";
import { quote, validateAmount } from "../../lib/pricing";
import { sendFlowStore } from "../../state/send-flow";
import { useRates } from "../../hooks/useRates";

// The rates request, live quote and amount validity the send steps share
export function useSendQuote() {
  const rates = useRates();
  const flow = useStore(sendFlowStore);
  const snapshot = rates.data;
  const amount = parseAmountToMinor(flow.amountText);
  const result = snapshot
    ? quote(snapshot, { amount: amount ?? 0, source: flow.source, target: flow.target })
    : null;

  if (!snapshot || !result) return { rates, flow, ready: false } as const;

  return {
    rates,
    flow,
    snapshot,
    ready: true,
    amount,
    quote: result,
    amountIssue: validateAmount(snapshot, amount),
    labels: {
      amount: amount ? formatMoney(amount, flow.source) : null,
      fee: formatMoney(result.fee, flow.source),
      converted: formatMoney(result.converted, flow.source),
      receives: formatMoney(result.recipientReceives, flow.target),
      rate: formatRate(result.rate),
    },
  } as const;
}

export type SendQuote = ReturnType<typeof useSendQuote>;
export type ReadyQuote = Extract<SendQuote, { ready: true }>;
