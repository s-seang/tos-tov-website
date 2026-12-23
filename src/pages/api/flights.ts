/* POST /api/flights → live flight offers from Duffel for the trip's dates. */
import type { APIRoute } from "astro";
import { searchOffers, type SearchInput } from "@/lib/server/duffel";
import { IATA, bad, fail, isDate, json, readJson, today } from "@/lib/server/http";

export const prerender = false;

const CABINS = ["economy", "premium_economy", "business", "first"] as const;

export const POST: APIRoute = async ({ request }) => {
  try {
    const b = await readJson(request);
    const origin = String(b.origin ?? "").toUpperCase();
    const destination = String(b.destination ?? "").toUpperCase();
    if (!IATA.test(origin) || !IATA.test(destination)) throw bad("Choose the airports from the list.");
    if (origin === destination) throw bad("Departure and arrival airports are the same.");
    if (!isDate(b.depart) || b.depart < today()) throw bad("Choose a departure date from today on.");
    if (b.return !== undefined && b.return !== "" && (!isDate(b.return) || b.return < b.depart)) throw bad("The return date must be on or after the departure date.");
    const adults = Number(b.adults);
    const children = Array.isArray(b.children) ? b.children.map(Number) : [];
    if (!Number.isInteger(adults) || adults < 1 || adults > 9) throw bad("1 to 9 adults.");
    if (children.length > 8 || children.some((a) => !Number.isInteger(a) || a < 0 || a > 17)) throw bad("Children must be 0 to 17 years old.");
    if (adults + children.length > 9) throw bad("Up to 9 travellers per booking.");
    const cabin = CABINS.find((c) => c === b.cabin) ?? "economy";
    const input: SearchInput = { origin, destination, depart: b.depart, return: b.return ? String(b.return) : undefined, adults, children, cabin };
    return json({ offers: await searchOffers(input) });
  } catch (err) {
    return fail(err);
  }
};
