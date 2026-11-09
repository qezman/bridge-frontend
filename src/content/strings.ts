// Every word the interface shows, in one place for content review (plain, warm, no jargon)

import type { DbState, TransferStatus } from "../types/api";

interface RateParts {
  source: string;
  rate: string;
  target: string;
}

interface DigitRange {
  min: number;
  max: number;
}

export const strings = {
  app: {
    name: "Bridge",
    homeLabel: "Bridge, send money",
    skipToContent: "Skip to content",
    demoNotice: "Demo, no real money moves.",
    titleSuffix: "Bridge",
  },

  nav: {
    label: "Main",
    send: "Send",
    activity: "Activity",
  },

  stepper: {
    progress: (step: number, total: number) => `Step ${step} of ${total}`,
    steps: ["Amount", "Recipient", "Review"] as const,
  },

  common: {
    back: "Back",
    continue: "Continue",
    tryAgain: "Try again",
    edit: "Edit",
    close: "Close",
    loading: "Loading",
    copy: "Copy",
    copied: "Copied",
  },

  amount: {
    title: "How much are you sending?",
    youSend: "You send",
    theyReceive: "They receive",
    sendCurrencyLabel: "Currency you send",
    receiveCurrencyLabel: "Currency they receive",
    // Together these read "1 GBP = 1,950 NGN. Fee: 2.40 GBP."
    rateLine: ({ source, rate, target }: RateParts) => `1 ${source} = ${rate} ${target}.`,
    feeLine: (fee: string) => `Fee: ${fee}.`,
    feeExplainer: (amount: string | null) =>
      `The fee comes out of ${amount ? `the ${amount}` : "the amount"} you send. It usually arrives in about a minute.`,
    errors: {
      empty: "Enter how much you want to send.",
      belowMin: (min: string) => `The smallest amount you can send is ${min}.`,
      aboveMax: (max: string) => `You can send up to ${max} at a time.`,
    },
    ratesErrorTitle: "We couldn't load today's rates",
    ratesErrorBody: "Check your connection and try again. Nothing has been sent.",
  },

  recipient: {
    title: "Who are you sending to?",
    summary: ({ amount, receives }: { amount: string | null; receives: string }) =>
      `You're sending ${amount}. They receive ${receives}.`,
    editAmount: "Edit amount",
    name: {
      label: "Full name",
      hint: "As it appears on their bank account.",
      empty: "Enter their full name.",
      tooShort: "Enter their full name, the way their bank has it.",
      invalid: "Names can only use letters, spaces, hyphens and apostrophes.",
    },
    bank: {
      label: "Bank",
      placeholder: "Search for their bank",
      empty: "Choose their bank from the list.",
      noMatch: (query: string) =>
        `No banks match "${query}". Check the spelling or try a shorter name.`,
      resultsCount: (count: number) => (count === 1 ? "1 bank found" : `${count} banks found`),
    },
    accountNumber: {
      label: "Account number",
      hint: ({ min, max }: DigitRange) =>
        min === max ? `${min} digits` : `${min} to ${max} digits`,
      empty: "Enter their account number.",
      digitsOnly: "Use numbers only, without spaces.",
      wrongLength: ({ min, max }: DigitRange) =>
        min === max
          ? `Account numbers have ${min} digits.`
          : `Account numbers have ${min} to ${max} digits.`,
    },
    submit: "Review transfer",
  },

  review: {
    title: "Check and send",
    amountHeading: "Amount",
    recipientHeading: "Recipient",
    editAmount: "Edit amount",
    editRecipient: "Edit recipient",
    youSend: "You send",
    fee: "Fee",
    converted: "We convert",
    rate: "Rate",
    rateValue: ({ source, rate, target }: RateParts) => `1 ${source} = ${rate} ${target}`,
    theyReceive: "They receive",
    name: "Name",
    bank: "Bank",
    accountNumber: "Account number",
    arrival: "It usually arrives in about a minute. We'll show you every step.",
    send: (amount: string | null) => `Send ${amount}`,
    sending: "Sending",
    leaveWarning: "Your transfer is still being confirmed.",
  },

  recovery: {
    title: "We couldn't confirm your transfer.",
    body: "We're checking safely, you will not be charged twice.",
    checkingNow: "Checking now",
    checkingIn: (seconds: number) =>
      seconds === 1 ? "Checking again in 1 second" : `Checking again in ${seconds} seconds`,
    offline: "You're offline. We'll check again as soon as you're back online.",
    stalledTitle: "We still couldn't confirm your transfer.",
    stalledBody:
      "Your money is safe. Check your connection, then try again. If the transfer went through, it will be in Activity.",
    viewActivity: "View activity",
    errorTitle: "We couldn't send this transfer.",
    errorBody: "Something in the details needs another look. Nothing has been sent.",
    editDetails: "Edit details",
  },

  readOnly: {
    title: "Sending is briefly paused",
    body: "Sending is briefly paused while we restore full service. You can still view your transfers.",
    recovered: "Sending is back on.",
  },

  region: {
    pill: (region: string) => `Served from ${region}`,
    pillPrefix: "Served from",
    unknown: "Connecting",
    switched: "We moved to a backup server. Everything is working.",
    switchedBack: "We're back on our usual server. Everything is working.",
    sheetTitle: "Where Bridge runs",
    sheetBody:
      "Bridge runs in two places at once, in different parts of the world. If one has a problem, we move you to the other automatically. Your transfers are kept in both, so nothing is lost.",
    servingLabel: "Serving you now",
    standby: "Standing by",
    sendingLabel: "Sending money",
    sending: {
      ok: "Available",
      read_only: "Briefly paused. You can still view your transfers.",
      down: "Unavailable right now. We're working on it.",
      unknown: "Checking",
    } satisfies Record<DbState | "unknown", string>,
    demo: "This is a demo. No real money moves.",
  },

  status: {
    receives: (name: string) => `${name} receives`,
    headline: {
      pending: "Transfer sent",
      processing: (name: string) => `On its way to ${name}`,
      completed: (name: string) => `Delivered to ${name}`,
    },
    body: {
      pending:
        "We've received your money and we're getting it ready. You don't need to do anything.",
      processing: (bank: string) =>
        `We're sending it to ${bank}. This usually takes less than a minute.`,
      completed: ({ name, bank }: { name: string; bank: string }) =>
        `It's in ${name}'s account at ${bank}. There's nothing more you need to do.`,
    },
    announce: {
      pending: "Transfer sent.",
      processing: "Your money is on its way.",
      completed: "Delivered.",
    } satisfies Record<TransferStatus, string>,
    steps: {
      sent: { title: "Sent", detail: (amount: string) => `We've received ${amount}.` },
      processing: {
        title: "Processing",
        detail: ({ rate }: { rate: string }) => `Converting at ${rate} and sending to their bank.`,
      },
      delivered: { title: "Delivered", detail: (name: string) => `In ${name}'s account.` },
    },
    stepState: { done: "Done", current: "In progress", upcoming: "Not started" },
    reference: "Reference",
    copyReference: "Copy reference",
    referenceCopied: "Reference copied",
    detailsHeading: "Details",
    youSent: "You sent",
    fee: "Fee",
    rate: "Rate",
    to: "To",
    bank: "Bank",
    sentAt: "Sent",
    leaveNote: "You can leave this page. Your transfer keeps going.",
    pollTrouble:
      "We're having trouble checking for updates. Your transfer is safe, we'll keep trying.",
    sendAgain: "Send money again",
    viewActivity: "View activity",
    notFoundTitle: "We can't find that transfer",
    notFoundBody: "The link may be incomplete. Your recent transfers are all in Activity.",
    errorTitle: "We couldn't load this transfer",
    errorBody: "Check your connection and try again. Your transfer is not affected.",
  },

  activity: {
    title: "Activity",
    emptyTitle: "No transfers yet",
    emptyBody: "When you send money, you can follow it here until it arrives.",
    emptyAction: "Send money",
    errorTitle: "We couldn't load your activity",
    errorBody: "Check your connection and try again.",
    listLabel: "Recent transfers",
    rowLabel: ({
      name,
      amount,
      status,
      date,
    }: Record<"name" | "amount" | "status" | "date", string>) =>
      `${amount} to ${name}, ${status}, ${date}`,
  },

  chips: {
    pending: "Sent",
    processing: "On its way",
    completed: "Delivered",
  } satisfies Record<TransferStatus, string>,

  dates: {
    today: (time: string) => `Today, ${time}`,
    yesterday: (time: string) => `Yesterday, ${time}`,
    other: (day: string, time: string) => `${day}, ${time}`,
  },

  notFound: {
    title: "This page doesn't exist",
    body: "The link may be out of date.",
    action: "Go to Send",
  },
};
