/* =============================================================
   DUFFEL (server only): airports, live flight offers, tickets.
   The token never reaches the browser. Docs: https://duffel.com/docs/api
   ============================================================= */
import { getSecret } from "astro:env/server";

const API = "https://api.duffel.com";

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 502,
  ) {
    super(message);
  }
}

function token(): string {
  const t = getSecret("DUFFEL_ACCESS_TOKEN");
  if (!t) throw new ApiError("Flight search isn't set up yet: add DUFFEL_ACCESS_TOKEN to the server's .env file.", 503);
  return t;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Duffel-Version": "v2",
      Authorization: `Bearer ${token()}`,
      ...init.headers,
    },
    signal: AbortSignal.timeout(45_000),
  });
  const body = (await res.json().catch(() => ({}))) as { data?: T; errors?: { message?: string; title?: string }[] };
  if (!res.ok || !body.data) {
    const e = body.errors?.[0];
    throw new ApiError(e?.message ?? e?.title ?? `Flight provider error (${res.status})`, res.status >= 500 ? 502 : 400);
  }
  return body.data;
}

/* ---------- Shapes we send to the browser (only what it needs) ---------- */
export interface Place {
  code: string;
  name: string;
  city: string;
  country: string;
  type: "airport" | "city";
}
export interface Segment {
  from: string;
  to: string;
  departs: string;
  arrives: string;
  flight: string;
  carrier: string;
}
export interface Slice {
  from: { code: string; city: string };
  to: { code: string; city: string };
  departs: string;
  arrives: string;
  /** ISO 8601 duration, e.g. PT14H25M */
  duration: string;
  stops: number;
  segments: Segment[];
}
export interface Offer {
  id: string;
  amount: string;
  currency: string;
  airline: string;
  logo?: string;
  expires: string;
  slices: Slice[];
  passengers: { id: string; type: string; age?: number }[];
  refundable: boolean | null;
  changeable: boolean | null;
}

/* ---------- Raw Duffel shapes (the parts we read) ---------- */
interface RawPlace {
  type: "airport" | "city";
  iata_code: string;
  name: string;
  city_name?: string | null;
  iata_country_code?: string;
  city?: { name: string } | null;
}
interface RawSegment {
  departing_at: string;
  arriving_at: string;
  origin: { iata_code: string };
  destination: { iata_code: string };
  marketing_carrier: { name: string; iata_code: string };
  marketing_carrier_flight_number: string;
}
interface RawOffer {
  id: string;
  total_amount: string;
  total_currency: string;
  expires_at: string;
  owner: { name: string; logo_symbol_url?: string | null };
  passengers: { id: string; type?: string | null; age?: number | null }[];
  conditions?: {
    refund_before_departure?: { allowed: boolean } | null;
    change_before_departure?: { allowed: boolean } | null;
  };
  slices: {
    duration: string | null;
    origin: { iata_code: string; city_name?: string | null; name: string };
    destination: { iata_code: string; city_name?: string | null; name: string };
    segments: RawSegment[];
  }[];
}

const toPlace = (p: RawPlace): Place => ({
  code: p.iata_code,
  name: p.name,
  city: p.city_name ?? p.city?.name ?? p.name,
  country: p.iata_country_code ?? "",
  type: p.type,
});

export function toOffer(o: RawOffer): Offer {
  return {
    id: o.id,
    amount: o.total_amount,
    currency: o.total_currency,
    airline: o.owner.name,
    logo: o.owner.logo_symbol_url ?? undefined,
    expires: o.expires_at,
    refundable: o.conditions?.refund_before_departure?.allowed ?? null,
    changeable: o.conditions?.change_before_departure?.allowed ?? null,
    passengers: o.passengers.map((p) => ({ id: p.id, type: p.type ?? "adult", age: p.age ?? undefined })),
    slices: o.slices.map((s) => ({
      from: { code: s.origin.iata_code, city: s.origin.city_name ?? s.origin.name },
      to: { code: s.destination.iata_code, city: s.destination.city_name ?? s.destination.name },
      departs: s.segments[0]?.departing_at ?? "",
      arrives: s.segments[s.segments.length - 1]?.arriving_at ?? "",
      duration: s.duration ?? "",
      stops: Math.max(0, s.segments.length - 1),
      segments: s.segments.map((g) => ({
        from: g.origin.iata_code,
        to: g.destination.iata_code,
        departs: g.departing_at,
        arrives: g.arriving_at,
        flight: `${g.marketing_carrier.iata_code} ${g.marketing_carrier_flight_number}`,
        carrier: g.marketing_carrier.name,
      })),
    })),
  };
}

/* ---------- Calls ---------- */
export async function findPlaces(query: string): Promise<Place[]> {
  const list = await call<RawPlace[]>(`/places/suggestions?query=${encodeURIComponent(query)}`);
  return list.filter((p) => p.iata_code).slice(0, 8).map(toPlace);
}

export interface SearchInput {
  origin: string;
  destination: string;
  depart: string;
  return?: string;
  adults: number;
  children: number[];
  cabin: "economy" | "premium_economy" | "business" | "first";
}

export async function searchOffers(q: SearchInput): Promise<Offer[]> {
  const slices = [{ origin: q.origin, destination: q.destination, departure_date: q.depart }];
  if (q.return) slices.push({ origin: q.destination, destination: q.origin, departure_date: q.return });
  const passengers = [...Array.from({ length: q.adults }, () => ({ type: "adult" })), ...q.children.map((age) => ({ age }))];
  const data = await call<{ offers: RawOffer[] }>(`/air/offer_requests?return_offers=true&supplier_timeout=25000`, {
    method: "POST",
    body: JSON.stringify({ data: { slices, passengers, cabin_class: q.cabin, max_connections: 2 } }),
  });
  return data.offers
    .sort((a, b) => Number(a.total_amount) - Number(b.total_amount))
    .slice(0, 30)
    .map(toOffer);
}

/** The offer as it stands now (price and availability can change). */
export async function getOffer(id: string): Promise<Offer> {
  return toOffer(await call<RawOffer>(`/air/offers/${encodeURIComponent(id)}`));
}

export interface Traveller {
  id: string;
  title: "mr" | "ms" | "mrs" | "miss" | "dr";
  given_name: string;
  family_name: string;
  born_on: string;
  gender: "m" | "f";
  email: string;
  phone_number: string;
}

/** Book the tickets, paid from the Duffel balance (after the card payment cleared). */
export async function createOrder(offer: Offer, travellers: Traveller[]): Promise<{ id: string; reference: string }> {
  const order = await call<{ id: string; booking_reference: string }>(`/air/orders`, {
    method: "POST",
    body: JSON.stringify({
      data: {
        type: "instant",
        selected_offers: [offer.id],
        passengers: travellers,
        payments: [{ type: "balance", currency: offer.currency, amount: offer.amount }],
      },
    }),
  });
  return { id: order.id, reference: order.booking_reference };
}
