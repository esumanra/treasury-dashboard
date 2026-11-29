export type Currency = "USD" | "EUR" | "GBP" | "JPY" | "CHF" | "SGD";
export type WireRail = "SWIFT" | "ACH";
export type WireStatus = "pending" | "approved" | "settled" | "failed" | "flagged";
export type ReconciliationStatus = "reconciled" | "in_review" | "unreconciled";

export type DecimalString = string;

export interface WireTransfer {
  id: string;
  reference: string;
  rail: WireRail;
  beneficiary: string;
  amount: DecimalString;
  currency: Currency;
  status: WireStatus;
  sourceAccountId: string;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

export interface BankAccount {
  id: string;
  name: string;
  bank: string;
  country: string;
  currency: Currency;
  balance: DecimalString;
  reconciliationStatus: ReconciliationStatus;
  lastReconciledAt: string | null;
}
