/* =============================================================
   STRIPE (server only): Checkout Sessions, payment checks, refunds.
   Uses the REST API directly. With an sk_test_… key nothing real is
   charged; switching to live only means using an sk_live_… key.
   ============================================================= */
import { getSecret } from "astro:env/server";
import { ApiError } from "./duffel";

const API = "https://api.stripe.com/v1";

function key(): string {
  const k = getSecret("STRIPE_SECRET_KEY");
  if (!k) throw new ApiError("Payments aren't set up yet: add STRIPE_SECRET_KEY to the server's .env file.", 503);
  return k;
}

export const isTestMode = () => getSecret("STRIPE_SECRET_KEY")?.startsWith("sk_test_") ?? true;

/** Stripe wants form fields: a[b][0][c]=v */
function form(obj: Record<string, unknown>, prefix = "", out = new URLSearchParams()): URLSearchParams {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, name, out);
    else out.append(name, String(v));
  }
  return out;
}

async function call<T>(path: string, method: "GET" | "POST", body?: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key()}`, ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: body ? form(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new ApiError(data.error?.message ?? `Payment provider error (${res.status})`, res.status >= 500 ? 502 : 400);
  return data;
}

/* Amounts: Stripe counts in the smallest unit of the currency */
const ZERO_DECIMAL = new Set(["bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf"]);
const THREE_DECIMAL = new Set(["bhd", "jod", "kwd", "omr", "tnd"]);
export function minorUnits(amount: string, currency: string): number {
  const c = currency.toLowerCase();
  const n = Number(amount);
  if (ZERO_DECIMAL.has(c)) return Math.round(n);
  if (THREE_DECIMAL.has(c)) return Math.round((n * 1000) / 10) * 10;
  return Math.round(n * 100);
}

export interface Session {
  id: string;
  url: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  currency: string | null;
  metadata: Record<string, string>;
  payment_intent: { id: string; metadata: Record<string, string> } | string | null;
}

export interface LineItem {
  name: string;
  description?: string;
  /** In the currency's smallest unit (cents). */
  amount: number;
}

export function createSession(input: {
  lines: LineItem[];
  currency: string;
  email: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}): Promise<Session> {
  const line_items: Record<number, unknown> = {};
  input.lines.forEach((l, i) => {
    line_items[i] = {
      quantity: 1,
      price_data: { currency: input.currency.toLowerCase(), unit_amount: l.amount, product_data: { name: l.name.slice(0, 250), description: l.description?.slice(0, 500) || undefined } },
    };
  });
  return call<Session>("/checkout/sessions", "POST", {
    mode: "payment",
    customer_email: input.email,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    // Flight fares expire quickly: close the payment page after 30 minutes
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    line_items,
    metadata: input.metadata,
    payment_intent_data: { metadata: input.metadata },
  });
}

export const getSession = (id: string) => call<Session>(`/checkout/sessions/${encodeURIComponent(id)}?expand[]=payment_intent`, "GET");

export const tagPayment = (paymentIntent: string, metadata: Record<string, string>) =>
  call<unknown>(`/payment_intents/${encodeURIComponent(paymentIntent)}`, "POST", { metadata });

/** Refund all of a payment, or only `amount` (smallest currency unit). */
export const refund = (paymentIntent: string, amount?: number) => call<unknown>("/refunds", "POST", { payment_intent: paymentIntent, amount });
