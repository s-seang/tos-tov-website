/* GET /api/place?q=Empire State Building, New York → opening hours, phone, website (Google Maps). */
import type { APIRoute } from "astro";
import { placeInfo } from "@/lib/server/google";
import { bad, fail, json } from "@/lib/server/http";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  try {
    const q = (url.searchParams.get("q") ?? "").trim();
    if (q.length < 3 || q.length > 160) throw bad("Invalid place.");
    return json({ place: await placeInfo(q) });
  } catch (err) {
    return fail(err);
  }
};
