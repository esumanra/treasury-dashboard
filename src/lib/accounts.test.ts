import { describe, expect, it } from "vite-plus/test";
import { ACCOUNTS } from "@/api/mockData";
import { computeAccountSummary, filterAccounts } from "./accounts";

describe("accounts", () => {
  it("computes total USD liquidity and reconciliation counts", () => {
    const summary = computeAccountSummary(ACCOUNTS);
    expect(summary.totalAccounts).toBe(8);
    expect(summary.reconciledCount).toBe(4);
    expect(summary.attentionCount).toBe(4);
    expect(summary.totalLiquidityUsd).toBe("138966582.91");
  });

  it("filters by reconciliation status", () => {
    const unreconciled = filterAccounts(ACCOUNTS, "unreconciled", "all");
    expect(unreconciled.length).toBe(2);
    expect(unreconciled.every((a) => a.reconciliationStatus === "unreconciled")).toBe(true);
  });

  it("filters by currency and combined criteria", () => {
    expect(filterAccounts(ACCOUNTS, "all", "USD")).toHaveLength(2);
    expect(filterAccounts(ACCOUNTS, "reconciled", "USD")).toHaveLength(1);
    expect(filterAccounts(ACCOUNTS, "unreconciled", "JPY")).toHaveLength(0);
  });
});
