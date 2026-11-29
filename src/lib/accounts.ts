import Decimal from "decimal.js";
import { convertToUsd } from "@/lib/kpis";
import type { BankAccount, Currency, DecimalString, ReconciliationStatus } from "@/types/treasury";

export type ReconciliationFilter = "all" | ReconciliationStatus;
export type CurrencyFilter = "all" | Currency;

export interface AccountSummary {
  totalAccounts: number;
  totalLiquidityUsd: DecimalString;
  reconciledCount: number;
  attentionCount: number;
}

export function computeAccountSummary(accounts: readonly BankAccount[]): AccountSummary {
  const totalLiquidity = accounts.reduce(
    (sum, account) => sum.plus(convertToUsd(account.balance, account.currency)),
    new Decimal(0),
  );

  let reconciledCount = 0;
  let attentionCount = 0;

  for (const account of accounts) {
    if (account.reconciliationStatus === "reconciled") {
      reconciledCount += 1;
    } else {
      attentionCount += 1;
    }
  }

  return {
    totalAccounts: accounts.length,
    totalLiquidityUsd: totalLiquidity.toFixed(2),
    reconciledCount,
    attentionCount,
  };
}

export function filterAccounts(
  accounts: readonly BankAccount[],
  reconciliation: ReconciliationFilter,
  currency: CurrencyFilter,
): BankAccount[] {
  return accounts.filter((account) => {
    if (reconciliation !== "all" && account.reconciliationStatus !== reconciliation) {
      return false;
    }
    if (currency !== "all" && account.currency !== currency) {
      return false;
    }
    return true;
  });
}
