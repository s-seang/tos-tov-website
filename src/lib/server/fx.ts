/* US$ → another currency, at the European Central Bank's daily rate
   (frankfurter.app, free, no key). Used only when a flight is priced in
   another currency, so the whole order can be paid in one currency. */
import { ApiError } from "./duffel";

const cache = new Map<string, { at: number; rate: number; date: string }>();

export async function usdRate(currency: string): Promise<{ rate: number; date: string }> {
  const cur = currency.toUpperCase();
  if (cur === "USD") return { rate: 1, date: "" };
  const hit = cache.get(cur);
  if (hit && Date.now() - hit.at < 3_600_000) return hit;
  try {
    const res = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${encodeURIComponent(cur)}`, { signal: AbortSignal.timeout(10_000) });
    const data = (await res.json()) as { rates?: Record<string, number>; date?: string };
    const rate = data.rates?.[cur];
    if (!res.ok || !rate) throw new Error("no rate");
    const out = { at: Date.now(), rate, date: data.date ?? "" };
    cache.set(cur, out);
    return out;
  } catch {
    throw new ApiError(`We can't convert prices to ${cur} right now. Try again in a minute, or book the flight on its own.`, 502);
  }
}
