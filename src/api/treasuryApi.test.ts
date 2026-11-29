import { beforeEach, describe, expect, it } from "vite-plus/test";
import { approveWire, fetchAccounts, fetchWires, resetMockData } from "./treasuryApi";

describe("treasuryApi", () => {
  beforeEach(() => {
    resetMockData();
  });

  it("returns wires with unique ids", async () => {
    const wires = await fetchWires();
    expect(wires.length).toBeGreaterThan(0);
    expect(new Set(wires.map((w) => w.id)).size).toBe(wires.length);
  });

  it("returns bank accounts", async () => {
    const accounts = await fetchAccounts();
    expect(accounts.length).toBeGreaterThan(0);
  });

  it("approves a pending wire", async () => {
    const wires = await fetchWires();
    const pending = wires.find((w) => w.status === "pending");
    expect(pending).toBeDefined();
    const updated = await approveWire(pending!.id);
    expect(updated.status).toBe("approved");
  });

  it("rejects approving a non-pending wire", async () => {
    const wires = await fetchWires();
    const settled = wires.find((w) => w.status === "settled");
    expect(settled).toBeDefined();
    await expect(approveWire(settled!.id)).rejects.toThrow(/cannot be approved/);
  });
});
