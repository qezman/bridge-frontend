export interface Corridor {
  country: string;
  account: { min: number; max: number };
  banks: string[];
}

// Destinations by currency; bank names are real so search feels real, the money is not
const CORRIDORS = {
  NGN: {
    country: "Nigeria",
    account: { min: 10, max: 10 },
    banks: [
      "Access Bank",
      "Ecobank Nigeria",
      "Fidelity Bank",
      "First Bank of Nigeria",
      "First City Monument Bank",
      "Guaranty Trust Bank",
      "Kuda Microfinance Bank",
      "Moniepoint Microfinance Bank",
      "OPay",
      "Polaris Bank",
      "Stanbic IBTC Bank",
      "Sterling Bank",
      "Union Bank of Nigeria",
      "United Bank for Africa",
      "Wema Bank",
      "Zenith Bank",
    ],
  },
  GHS: {
    country: "Ghana",
    account: { min: 13, max: 16 },
    banks: [
      "Absa Bank Ghana",
      "Access Bank Ghana",
      "CalBank",
      "Ecobank Ghana",
      "Fidelity Bank Ghana",
      "GCB Bank",
      "Republic Bank Ghana",
      "Stanbic Bank Ghana",
      "Standard Chartered Ghana",
      "Zenith Bank Ghana",
    ],
  },
  KES: {
    country: "Kenya",
    account: { min: 10, max: 14 },
    banks: [
      "Absa Bank Kenya",
      "Co-operative Bank of Kenya",
      "Diamond Trust Bank",
      "Equity Bank",
      "Family Bank",
      "I&M Bank",
      "KCB Bank",
      "NCBA Bank",
      "Stanbic Bank Kenya",
      "Standard Chartered Kenya",
    ],
  },
} satisfies Record<string, Corridor>;

const isCorridor = (currency: string): currency is keyof typeof CORRIDORS => currency in CORRIDORS;

export const corridorFor = (currency: string): Corridor =>
  isCorridor(currency) ? CORRIDORS[currency] : CORRIDORS.NGN;
