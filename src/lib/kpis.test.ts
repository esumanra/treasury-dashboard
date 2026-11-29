import { describe, expect, it } from "vite-plus/test";
import type { BankAccount, WireTransfer } from "@/types/treasury";
import { computeTreasuryKpis, convertToUsd } from "./kpis";

describe("kpis", () => {
  it("converts currencies to USD using exact decimal math", () => {
    expect(convertToUsd("100.00", "EUR").toFixed(2)).toBe("108.00");
    expect(convertToUsd("1000", "JPY").toFixed(2)).toBe("6.50");
  });

  it("computes total liquidity and wire status counts", () => {
    const accounts: BankAccount[] = [
      {
        id: "ACC-1",
        name: "Op USD",
        bank: "JPM",
        country: "US",
        currency: "USD",
        balance: "100.10",
        reconciliationStatus: "reconciled",
        lastReconciledAt: null,
      },
      {
        id: "ACC-2",
        name: "Op EUR",
        bank: "DB",
        country: "DE",
        currency: "EUR",
        balance: "100.00",
        reconciliationStatus: "reconciled",
        lastReconciledAt: null,
      },
      {
        id: "ACC-3",
        name: "Op JPY",
        bank: "MUFG",
        country: "JP",
        currency: "JPY",
        balance: "1000",
        reconciliationStatus: "in_review",
        lastReconciledAt: null,
      },
    ];

    const wires: WireTransfer[] = [
      {
        id: "WT-1",
        reference: "REF-1",
        rail: "SWIFT",
        beneficiary: "A",
        amount: "500.00",
        currency: "USD",
        status: "pending",
        sourceAccountId: "ACC-1",
        createdAt: "2026-11-27T10:00:00Z",
      },
      {
        id: "WT-2",
        reference: "REF-2",
        rail: "ACH",
        beneficiary: "B",
        amount: "200.00",
        currency: "USD",
        status: "failed",
        sourceAccountId: "ACC-1",
        createdAt: "2026-11-27T09:00:00Z",
      },
      {
        id: "WT-3",
        reference: "REF-3",
        rail: "SWIFT",
        beneficiary: "C",
        amount: "300.00",
        currency: "EUR",
        status: "flagged",
        sourceAccountId: "ACC-2",
        createdAt: "2026-11-27T08:00:00Z",
      },
      {
        id: "WT-4",
        reference: "REF-4",
        rail: "SWIFT",
        beneficiary: "D",
        amount: "400.00",
        currency: "USD",
        status: "settled",
        sourceAccountId: "ACC-1",
        createdAt: "2026-11-27T07:00:00Z",
      },
    ];

    const result = computeTreasuryKpis(accounts, wires);
    expect(result.totalLiquidityUsd).toBe("214.60");
    expect(result.pendingCount).toBe(1);
    expect(result.failedOrFlaggedCount).toBe(2);
  });
});
