import type { BankAccount, WireRail, WireStatus, WireTransfer } from "@/types/treasury";
import Decimal from "decimal.js";
import { currencyDecimals } from "@/lib/money";

/** Small seeded PRNG so the mock data is identical on every run (stable tests). */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ACCOUNTS: readonly BankAccount[] = [
  {
    id: "ACC-001",
    name: "Operating USD",
    bank: "JPMorgan Chase",
    country: "US",
    currency: "USD",
    balance: "48250000.55",
    reconciliationStatus: "reconciled",
    lastReconciledAt: "2026-11-27T18:00:00Z",
  },
  {
    id: "ACC-002",
    name: "Collections USD",
    bank: "Citibank",
    country: "US",
    currency: "USD",
    balance: "12730400.1",
    reconciliationStatus: "in_review",
    lastReconciledAt: "2026-11-26T18:00:00Z",
  },
  {
    id: "ACC-003",
    name: "Operating EUR",
    bank: "Deutsche Bank",
    country: "DE",
    currency: "EUR",
    balance: "21480900.0",
    reconciliationStatus: "reconciled",
    lastReconciledAt: "2026-11-27T18:00:00Z",
  },
  {
    id: "ACC-004",
    name: "Payments EUR",
    bank: "BNP Paribas",
    country: "FR",
    currency: "EUR",
    balance: "6310250.75",
    reconciliationStatus: "unreconciled",
    lastReconciledAt: "2026-11-20T18:00:00Z",
  },
  {
    id: "ACC-005",
    name: "Operating GBP",
    bank: "HSBC",
    country: "GB",
    currency: "GBP",
    balance: "15920000.0",
    reconciliationStatus: "reconciled",
    lastReconciledAt: "2026-11-27T18:00:00Z",
  },
  {
    id: "ACC-006",
    name: "Operating JPY",
    bank: "MUFG",
    country: "JP",
    currency: "JPY",
    balance: "2150000000",
    reconciliationStatus: "in_review",
    lastReconciledAt: "2026-11-25T18:00:00Z",
  },
  {
    id: "ACC-007",
    name: "Operating CHF",
    bank: "UBS",
    country: "CH",
    currency: "CHF",
    balance: "8840300.4",
    reconciliationStatus: "reconciled",
    lastReconciledAt: "2026-11-27T18:00:00Z",
  },
  {
    id: "ACC-008",
    name: "APAC SGD",
    bank: "DBS",
    country: "SG",
    currency: "SGD",
    balance: "5120000.0",
    reconciliationStatus: "unreconciled",
    lastReconciledAt: null,
  },
];

const BENEFICIARIES = [
  "Northwind Capital LLC",
  "Harbor Point Partners",
  "Meridian Logistics GmbH",
  "Atlas Fund Services",
  "Crescent Ridge Holdings",
  "Brightwater Advisory",
  "Summit Custody Ltd",
  "Lakeshore Realty Trust",
  "Orion Infrastructure SA",
  "Pacific Rim Ventures",
] as const;

/** Repeated entries weight the distribution toward realistic statuses. */
const STATUS_POOL: readonly WireStatus[] = [
  "settled",
  "settled",
  "settled",
  "settled",
  "settled",
  "approved",
  "approved",
  "pending",
  "pending",
  "pending",
  "failed",
  "flagged",
];

const BASE_TIME = Date.UTC(2026, 10, 27, 17, 0, 0);
const HOUR_MS = 3_600_000;

export function generateWires(count = 60): WireTransfer[] {
  const rand = mulberry32(42);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)];

  return Array.from({ length: count }, (_, i): WireTransfer => {
    const account = pick(ACCOUNTS);
    const rail: WireRail = account.currency === "USD" && rand() < 0.5 ? "ACH" : "SWIFT";
    return {
      id: `WT-${1001 + i}`,
      reference: `REF-${(900000 + Math.floor(rand() * 99999)).toString()}`,
      rail,
      beneficiary: pick(BENEFICIARIES),
      amount: new Decimal(Math.round((5_000 + rand() * 1_995_000) * 100))
        .div(100)
        .toFixed(currencyDecimals(account.currency)),
      currency: account.currency,
      status: pick(STATUS_POOL),
      sourceAccountId: account.id,
      createdAt: new Date(BASE_TIME - i * 5 * HOUR_MS).toISOString(),
    };
  });
}
