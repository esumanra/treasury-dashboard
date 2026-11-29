import type { BankAccount, WireTransfer } from "@/types/treasury";
import { ACCOUNTS, generateWires } from "./mockData";

/** Simulated network latency. Zero under Vitest so tests stay fast. */
const LATENCY_MS = import.meta.env.MODE === "test" ? 0 : 300;

const delay = (ms: number = LATENCY_MS): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

let wires: WireTransfer[] = generateWires();

export async function fetchWires(): Promise<WireTransfer[]> {
  await delay();
  return wires.map((w) => ({ ...w }));
}

export async function fetchAccounts(): Promise<BankAccount[]> {
  await delay();
  return ACCOUNTS.map((a) => ({ ...a }));
}

export async function approveWire(id: string): Promise<WireTransfer> {
  await delay();
  const current = wires.find((w) => w.id === id);
  if (!current) {
    throw new Error(`Wire ${id} not found`);
  }
  if (current.status !== "pending") {
    throw new Error(`Wire ${id} is ${current.status} and cannot be approved`);
  }
  const updated: WireTransfer = { ...current, status: "approved" };
  wires = wires.map((w) => (w.id === id ? updated : w));
  return { ...updated };
}

/** Test helper: restore the initial mock state. */
export function resetMockData(): void {
  wires = generateWires();
}
