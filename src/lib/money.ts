import Decimal from "decimal.js";
import type { Currency, DecimalString } from "@/types/treasury";

/** Number of decimal places each currency uses. JPY has none. */
export function currencyDecimals(currency: Currency): number {
  return currency === "JPY" ? 0 : 2;
}

/** Exact sum of decimal strings, with no floating-point drift. */
export function sumDecimal(values: readonly DecimalString[]): Decimal {
  return values.reduce((total, value) => total.plus(value), new Decimal(0));
}

/**
 * Display formatting only. Number() is used at the very edge of the UI,
 * after all exact math has been done with Decimal.
 */
export function formatMoney(amount: DecimalString, currency: Currency): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(amount));
}
