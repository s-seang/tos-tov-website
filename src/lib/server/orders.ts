/* =============================================================
   ORDERS (server only): one JSON file per order in ./orders
   (or ORDERS_DIR). Holds customer details: the folder is in
   .gitignore and must never be published. On a host without a
   lasting disk (serverless), swap these three functions for a
   database.
   ============================================================= */
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import type { Traveller } from "./duffel";

const DIR = path.resolve(process.env.ORDERS_DIR || "orders");

export type ItemStatus = "to_book" | "booked" | "unavailable" | "refunded";

export interface OrderLine {
  kind: "flight" | "hotel" | "table" | "ticket" | "fee";
  id: string;
  name: string;
  detail: string;
  /** Smallest currency unit, in the order's currency. */
  amount: number;
  estimate: boolean;
  status: ItemStatus;
  /** Confirmation number from the hotel / restaurant / airline. */
  ref?: string;
  note?: string;
}

export interface Order {
  id: string;
  created: string;
  status: "awaiting_payment" | "paid" | "done" | "cancelled";
  paidAt?: string;
  test: boolean;
  slug: string;
  country: string;
  plan: string;
  currency: string;
  total: number;
  /** "1 US$ = 0.79 GBP (ECB, 2026-12-23)" when trip items were converted. */
  rate?: string;
  lines: OrderLine[];
  lead: { name: string; email: string; phone: string };
  notes: string;
  flight?: { offerId: string; amount: string; currency: string; airline: string; travellers: Traveller[]; orderId?: string; message?: string };
  stripeSession?: string;
}

const file = (id: string) => path.join(DIR, `${id}.json`);
const ID = /^TT-[A-Z0-9]{8}$/;

export function newOrderId(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return `TT-${[...randomBytes(8)].map((b) => abc[b % abc.length]).join("")}`;
}

export async function saveOrder(order: Order): Promise<void> {
  await mkdir(DIR, { recursive: true });
  const tmp = `${file(order.id)}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(order, null, 2), { mode: 0o600 });
  await rename(tmp, file(order.id));
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!ID.test(id)) return null;
  try {
    return JSON.parse(await readFile(file(id), "utf8")) as Order;
  } catch {
    return null;
  }
}

export async function listOrders(): Promise<Order[]> {
  const names = await readdir(DIR).catch(() => [] as string[]);
  const orders = await Promise.all(names.filter((n) => /^TT-[A-Z0-9]{8}\.json$/.test(n)).map((n) => getOrder(n.slice(0, -5))));
  return orders.filter((o): o is Order => Boolean(o)).sort((a, b) => b.created.localeCompare(a.created));
}
