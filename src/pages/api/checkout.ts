/* POST /api/checkout → saves the order and opens a Stripe Checkout page for it.
   Tos Tov is the seller: the traveller pays Tos Tov once for the flights,
   hotels, tables and tickets they chose. Prices are worked out here again
   (see lib/server/order.ts), never taken from the browser. */
import type { APIRoute } from "astro";
import { priceOrder, readOrder } from "@/lib/server/order";
import { newOrderId, saveOrder, type Order } from "@/lib/server/orders";
import { createSession, isTestMode } from "@/lib/server/stripe";
import { bad, fail, json, readJson } from "@/lib/server/http";

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  try {
    const input = readOrder(await readJson(request));
    const p = await priceOrder(input);
    const order: Order = {
      id: newOrderId(),
      created: new Date().toISOString(),
      status: "awaiting_payment",
      test: isTestMode(),
      slug: input.slug,
      country: p.country,
      plan: p.option.title,
      currency: p.currency,
      total: p.total,
      rate: p.rate,
      lines: p.lines,
      lead: { name: `${input.lead.given} ${input.lead.family}`, email: input.email, phone: input.phone },
      notes: input.notes,
      flight: p.offer ? { offerId: p.offer.id, amount: p.offer.amount, currency: p.offer.currency, airline: p.offer.airline, travellers: input.travellers } : undefined,
    };

    // Nothing to pay (e.g. only free table bookings): the order goes straight to the team
    if (p.total === 0) {
      order.status = "paid";
      order.paidAt = order.created;
      await saveOrder(order);
      return json({ url: `${url.origin}/plan/${input.slug}/reserve/?order=${order.id}` });
    }

    const session = await createSession({
      lines: p.lines.filter((l) => l.amount > 0).map((l) => ({ name: `${l.name}${l.estimate ? " (estimate)" : ""}`, description: l.detail, amount: l.amount })),
      currency: p.currency,
      email: input.email,
      successUrl: `${url.origin}/plan/${input.slug}/reserve/?booking={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${url.origin}/plan/${input.slug}/reserve/?booking=cancelled`,
      metadata: { order_id: order.id, slug: input.slug },
    });
    if (!session.url) throw bad("Couldn't open the payment page. Please try again.");
    order.stripeSession = session.id;
    await saveOrder(order);
    return json({ url: session.url });
  } catch (err) {
    return fail(err);
  }
};
