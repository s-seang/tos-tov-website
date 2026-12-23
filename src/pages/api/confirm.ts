/* GET /api/confirm?session_id=cs_… (back from Stripe) or ?order=TT-… (free orders)
   → checks the payment, books the flight with Duffel, and hands the hotels,
   tables and tickets to the Tos Tov team (/admin/orders). Safe to call again:
   the order file remembers what was done, so a reload never books twice.
   If the airline can't issue the tickets, only the flight part is refunded. */
import type { APIRoute } from "astro";
import { createOrder, getOffer } from "@/lib/server/duffel";
import { getOrder, saveOrder, type Order } from "@/lib/server/orders";
import { getSession, refund } from "@/lib/server/stripe";
import { agency } from "@/data/agency";
import { bad, fail, json } from "@/lib/server/http";

export const prerender = false;

const busy = new Set<string>();

/** What the traveller may see (no passport details). */
const view = (o: Order) => ({
  status: "paid",
  order: o.id,
  test: o.test,
  currency: o.currency,
  total: o.total,
  email: o.lead.email,
  promise: agency.promise,
  lines: o.lines.map(({ kind, name, detail, amount, estimate, status, ref, note }) => ({ kind, name, detail, amount, estimate, status, ref, note })),
});

export const GET: APIRoute = async ({ url }) => {
  const sessionId = url.searchParams.get("session_id") ?? "";
  const orderId = url.searchParams.get("order") ?? "";
  const lock = sessionId || orderId;
  try {
    if (sessionId && !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) throw bad("Invalid payment reference.");
    if (!sessionId && !/^TT-[A-Z0-9]{8}$/.test(orderId)) throw bad("Invalid order reference.");
    if (busy.has(lock)) return json({ status: "pending" });
    busy.add(lock);

    if (!sessionId) {
      // Free orders only (no payment): anything else needs its Stripe session
      const o = await getOrder(orderId);
      if (!o || o.total !== 0) throw bad("Order not found.");
      return json(view(o));
    }

    const session = await getSession(sessionId);
    const order = await getOrder(session.metadata.order_id ?? "");
    if (!order || order.stripeSession !== session.id) throw bad("Order not found.");
    if (session.payment_status !== "paid") return json({ status: "unpaid", test: order.test });
    if (order.status !== "awaiting_payment") return json(view(order));

    const pi = typeof session.payment_intent === "object" && session.payment_intent ? session.payment_intent : null;
    if (!pi) throw bad("Payment not found.");
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    await saveOrder(order);

    // Flights are booked straight away; everything else goes to the team
    const line = order.lines.find((l) => l.kind === "flight");
    if (order.flight && line) {
      try {
        const offer = await getOffer(order.flight.offerId);
        if (offer.amount !== order.flight.amount || offer.currency !== order.flight.currency) throw new Error("the fare changed after payment");
        const booked = await createOrder(offer, order.flight.travellers);
        order.flight.orderId = booked.id;
        line.status = "booked";
        line.ref = booked.reference;
      } catch (err) {
        await refund(pi.id, line.amount);
        line.status = "refunded";
        line.note = `The airline couldn't issue these tickets (${err instanceof Error ? err.message : "booking failed"}). This part of your payment has been refunded.`;
        order.flight.message = line.note;
      }
      await saveOrder(order);
    }
    return json(view(order));
  } catch (err) {
    return fail(err);
  } finally {
    busy.delete(lock);
  }
};
