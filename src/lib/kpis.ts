import Decimal from "decimal.js";
import type { BankAccount, Currency, DecimalString, WireTransfer } from "@/types/treasury";

/** Illustrative mock FX rates (1 unit -> USD). Production apps pull from an FX feed. */
export const MOCK_FX_TO_USD: Readonly<Record<Currency, DecimalString>> = {
  USD: "1",
  EUR: "1.08",
  GBP: "1.27",
  JPY: "0.0065",
  CHF: "1.13",
  SGD: "0.74",
};

export interface TreasuryKpis {
  totalLiquidityUsd: DecimalString;
  pendingCount: number;
  failedOrFlaggedCount: number;
}

export function convertToUsd(amount: DecimalString, currency: Currency): Decimal {
  return new Decimal(amount).times(MOCK_FX_TO_USD[currency]);
}

export function computeTreasuryKpis(
  accounts: readonly BankAccount[],
  wires: readonly WireTransfer[],
): TreasuryKpis {
  const totalLiquidity = accounts.reduce(
    (sum, account) => sum.plus(convertToUsd(account.balance, account.currency)),
    new Decimal(0),
  );

  let pendingCount = 0;
  let failedOrFlaggedCount = 0;

  for (const wire of wires) {
    if (wire.status === "pending") {
      pendingCount += 1;
    } else if (wire.status === "failed" || wire.status === "flagged") {
      failedOrFlaggedCount += 1;
    }
  }

  return {
    totalLiquidityUsd: totalLiquidity.toFixed(2),
    pendingCount,
    failedOrFlaggedCount,
  };
}
