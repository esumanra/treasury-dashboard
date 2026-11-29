import { describe, expect, it } from "vite-plus/test";
import { currencyDecimals, formatMoney, sumDecimal } from "./money";

describe("money", () => {
  it("sums decimals exactly", () => {
    expect(sumDecimal(["0.1", "0.2"]).toString()).toBe("0.3");
  });

  it("returns zero for an empty list", () => {
    expect(sumDecimal([]).toString()).toBe("0");
  });

  it("uses zero decimals for JPY and two for others", () => {
    expect(currencyDecimals("JPY")).toBe(0);
    expect(currencyDecimals("USD")).toBe(2);
  });

  it("formats currency amounts", () => {
    expect(formatMoney("1234.5", "USD")).toBe("$1,234.50");
    expect(formatMoney("1000", "JPY")).toBe("¥1,000");
  });
});
