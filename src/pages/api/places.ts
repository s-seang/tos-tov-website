/* GET /api/places?q=lon → airports and cities that match (for the "Flying from" box). */
import type { APIRoute } from "astro";
import { findPlaces } from "@/lib/server/duffel";
import { bad, fail, json } from "@/lib/server/http";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  try {
    const q = (url.searchParams.get("q") ?? "").trim();
    if (q.length < 2 || q.length > 50) throw bad("Type at least 2 letters.");
    return json({ places: await findPlaces(q) });
  } catch (err) {
    return fail(err);
  }
};
