/* =============================================================
   GOOGLE MAPS (server only): opening hours, phone and website of a
   place, from the Places API (New) Text Search. Results are kept in
   memory for 12 hours so the same place isn't looked up again.
   ============================================================= */
import { getSecret } from "astro:env/server";
import { ApiError } from "./duffel";

export interface PlaceInfo {
  name: string;
  address: string;
  /** "Monday: 9:00 AM – 5:00 PM", … (Google's wording, local time) */
  hours: string[] | null;
  openNow: boolean | null;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
}

interface RawPlace {
  displayName?: { text: string };
  formattedAddress?: string;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
}

const FIELDS = [
  "places.displayName",
  "places.formattedAddress",
  "places.currentOpeningHours",
  "places.regularOpeningHours",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.googleMapsUri",
].join(",");

const cache = new Map<string, { at: number; info: PlaceInfo | null }>();
const DAY = 12 * 60 * 60 * 1000;

export async function placeInfo(query: string): Promise<PlaceInfo | null> {
  const key = getSecret("GOOGLE_MAPS_API_KEY");
  if (!key) throw new ApiError("Google Maps isn't set up yet: add GOOGLE_MAPS_API_KEY to the server's .env file.", 503);
  const id = query.toLowerCase();
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < DAY) return hit.info;

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
    body: JSON.stringify({ textQuery: query, languageCode: "en", pageSize: 1 }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as { places?: RawPlace[]; error?: { message?: string } };
  if (!res.ok) throw new ApiError(data.error?.message ?? `Google Maps error (${res.status})`, 502);

  const p = data.places?.[0];
  const hours = p?.regularOpeningHours ?? p?.currentOpeningHours;
  const info: PlaceInfo | null = p
    ? {
        name: p.displayName?.text ?? query,
        address: p.formattedAddress ?? "",
        hours: hours?.weekdayDescriptions?.length ? hours.weekdayDescriptions : null,
        openNow: p.currentOpeningHours?.openNow ?? p.regularOpeningHours?.openNow ?? null,
        phone: p.internationalPhoneNumber ?? null,
        website: p.websiteUri ?? null,
        mapsUrl: p.googleMapsUri ?? null,
      }
    : null;
  if (cache.size > 2000) cache.clear();
  cache.set(id, { at: Date.now(), info });
  return info;
}
