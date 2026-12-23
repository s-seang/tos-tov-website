/* POST /api/quote → the exact price of an order, worked out on the server
   (the same numbers /api/checkout will charge). */
import type { APIRoute } from "astro";
import { priceOrder, readOrder } from "@/lib/server/order";
import { fail, json, readJson } from "@/lib/server/http";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const p = await priceOrder(readOrder(await readJson(request), false));
    return json({ currency: p.currency, total: p.total, rate: p.rate, lines: p.lines.map(({ kind, id, name, detail, amount, estimate }) => ({ kind, id, name, detail, amount, estimate })) });
  } catch (err) {
    return fail(err);
  }
};
