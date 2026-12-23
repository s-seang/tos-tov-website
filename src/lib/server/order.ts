/* =============================================================
   PRICE AN ORDER (server only)
   The browser sends only choices (which hotels, tables, tickets,
   which flight). Prices are worked out here again from the trip
   data and from Duffel, so nothing the browser says about money
   is trusted.
   ============================================================= */
import { INTERESTS, tripCountries } from "@/data/trips";
import { agency } from "@/data/agency";
import { buildTripPool, type PoolSpot, type PoolStop, type TripPool } from "@/lib/trip";
import { buildOption, type Answers, type Option, type OptionPlan } from "@/scripts/plan/model";
import { bookables, hotelName } from "@/scripts/plan/bookables";
import { getOffer, type Offer, type Traveller } from "./duffel";
import { usdRate } from "./fx";
import { minorUnits } from "./stripe";
import { bad, isDate, today } from "./http";
import type { OrderLine } from "./orders";

/* ---------- Trip data, built once per country ---------- */
const pools = new Map<string, TripPool>();
export function poolFor(slug: string): TripPool {
  let pool = pools.get(slug);
  if (!pool) {
    const trip = tripCountries.find((t) => t.slug === slug);
    if (!trip) throw bad("Invalid trip.");
    pool = buildTripPool(trip);
    pools.set(slug, pool);
  }
  return pool;
}

/* ---------- Checking what the browser sent ---------- */
const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown, max = 80) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const listOf = <T extends string>(v: unknown, list: readonly T[]): T[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is T => list.includes(x as T)))] : []);
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

function readAnswers(v: unknown): Answers {
  const a = obj(v);
  const stay = listOf(a.stay, ["hotel", "resort", "hostel", "guesthouse", "other"] as const);
  return {
    days: num(a.days, 1, 21, 5),
    start: isDate(a.start) ? a.start : undefined,
    party: oneOf(a.party, ["solo", "couple", "family", "friends", "other"] as const, "couple"),
    people: num(a.people, 1, 20, 2),
    interests: listOf(a.interests, INTERESTS.map((i) => i.id)),
    places: listOf(a.places, ["cities", "regions", "famous", "hidden", "mix", "other"] as const),
    budget: oneOf(a.budget, ["economy", "moderate", "luxury", "custom"] as const, "moderate"),
    customBudget: a.customBudget === undefined ? undefined : num(a.customBudget, 10, 5000, 100),
    stay: stay.length ? stay : ["hotel"],
    pace: oneOf(a.pace, ["relaxed", "balanced", "packed"] as const, "balanced"),
    lessTravel: a.lessTravel === true,
  };
}

const ownSpot = (kind: "eat" | "stay", v: unknown): PoolSpot | null => {
  const s = obj(v);
  const name = str(s.name);
  return name ? { kind, name, area: str(s.area), detail: "Your own choice.", own: true } : null;
};

function readPlan(v: unknown, pool: TripPool): OptionPlan {
  const p = obj(v);
  const custom: PoolStop[] = (Array.isArray(p.custom) ? p.custom.slice(0, 12) : []).flatMap((c) => {
    const s = obj(c);
    const id = str(s.id, 40);
    const name = str(s.name);
    const base = str(s.base);
    if (!/^own-[a-z0-9]+$/.test(id) || !name) return [];
    // A traveller's own place sits next to a real stop (or the arrival city): take its position from there
    const near = pool.stops.find((x) => x.base === base);
    const town = near?.base ?? pool.arrival.name;
    return [{ id, name, area: town, base: town, spots: [town], at: near?.at ?? pool.arrival.at, xy: near?.xy ?? pool.arrival.xy, kind: "gem" as const, setting: near?.setting ?? "city", interests: [], hours: 2, boat: false, summary: "", image: "", imageAlt: "", custom: true }];
  });
  const swaps = (kind: "eat" | "stay", raw: unknown) => {
    const out: Record<string, PoolSpot> = {};
    for (const [key, val] of Object.entries(obj(raw)).slice(0, 60)) {
      const name = str(obj(val).name);
      const known = (kind === "eat" ? pool.eat : pool.stay).find((s) => s.name === name);
      const spot = known ?? ownSpot(kind, val);
      if (spot) out[key.slice(0, 80)] = spot;
    }
    return out;
  };
  const ids = Array.isArray(p.stopIds) ? p.stopIds.filter((x): x is string => typeof x === "string").slice(0, 60) : [];
  return { key: str(p.key, 20) || "plan", title: str(p.title) || "Your trip", blurb: "", stopIds: ids, custom, eatSwap: swaps("eat", p.eatSwap), staySwap: swaps("stay", p.staySwap) };
}

const TITLES = ["mr", "ms", "mrs", "miss", "dr"] as const;
const NAME = /^[\p{L}][\p{L}\p{M} '\-.]{0,39}$/u;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const PHONE = /^\+[1-9]\d{6,14}$/;

function readTraveller(v: unknown, email: string, phone: string): Traveller {
  const t = obj(v);
  const title = TITLES.find((x) => x === t.title);
  const given = str(t.given_name, 40);
  const family = str(t.family_name, 40);
  if (typeof t.id !== "string" || !/^pas_[A-Za-z0-9]+$/.test(t.id)) throw bad("Traveller details are out of date. Choose the flight again.");
  if (!title) throw bad("Choose a title for every traveller.");
  if (!NAME.test(given) || !NAME.test(family)) throw bad("Enter first and last names as on the passport.");
  if (!isDate(t.born_on) || t.born_on >= today()) throw bad("Enter a valid date of birth for every traveller.");
  if (t.gender !== "m" && t.gender !== "f") throw bad("Choose the gender shown on the passport.");
  return { id: t.id, title, given_name: given, family_name: family, born_on: t.born_on, gender: t.gender, email, phone_number: phone };
}

export interface OrderInput {
  slug: string;
  answers: Answers;
  plan: OptionPlan;
  offerId?: string;
  travellers: Traveller[];
  lead: { given: string; family: string };
  email: string;
  phone: string;
  hotels: Map<string, string>;
  tables: Map<string, string>;
  tickets: Set<string>;
  notes: string;
}

/** Check the order request. `contact` = false for a price check before the traveller's details are in. */
export function readOrder(b: Record<string, unknown>, contact = true): OrderInput {
  const slug = str(b.slug, 40);
  if (!/^[a-z-]{2,40}$/.test(slug)) throw bad("Invalid trip.");
  const pool = poolFor(slug);
  const answers = readAnswers(b.answers);
  const start = b.start;
  if (isDate(start)) answers.start = start;
  const offerId = b.offerId ? str(b.offerId, 60) : undefined;
  if (offerId && !/^off_[A-Za-z0-9]+$/.test(offerId)) throw bad("Choose a flight again.");

  const sel = (raw: unknown, re: RegExp, value: (x: Record<string, unknown>) => string) => {
    const out = new Map<string, string>();
    for (const x of Array.isArray(raw) ? raw.slice(0, 80) : []) {
      const id = str(obj(x).id, 40);
      if (re.test(id)) out.set(id, value(obj(x)));
    }
    return out;
  };
  const hotels = sel(b.hotels, /^h\d{1,2}$/, (x) => str(x.room, 120));
  const tables = sel(b.tables, /^t\d{1,2}-\d$/, (x) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(str(x.time, 5)) ? str(x.time, 5) : ""));
  const tickets = new Set((Array.isArray(b.tickets) ? b.tickets : []).map((x) => str(x, 60)).filter((x) => /^k-[\w-]+$/.test(x)));

  const email = str(obj(b.contact).email, 254);
  const phone = str(obj(b.contact).phone, 30).replace(/[\s()-]/g, "");
  const lead = { given: str(obj(b.lead).given, 40), family: str(obj(b.lead).family, 40) };
  let travellers: Traveller[] = [];
  if (contact) {
    if (!EMAIL.test(email)) throw bad("Enter a valid email address.");
    if (!PHONE.test(phone)) throw bad("Enter the phone number with the country code, e.g. +1 212 555 0100.");
    if (offerId) {
      if (!Array.isArray(b.travellers) || !b.travellers.length || b.travellers.length > 9) throw bad("Add the traveller details.");
      travellers = b.travellers.map((t) => readTraveller(t, email, phone));
      lead.given ||= travellers[0].given_name;
      lead.family ||= travellers[0].family_name;
    }
    if (!NAME.test(lead.given) || !NAME.test(lead.family)) throw bad("Enter the lead traveller's first and last name.");
  }
  if (!offerId && !hotels.size && !tables.size && !tickets.size) throw bad("Choose at least one thing to book.");
  if ((hotels.size || tables.size || tickets.size) && !answers.start) throw bad("Choose the first day of the trip so we can book the right dates.");
  if (answers.start && answers.start < today()) throw bad("The trip dates are in the past: choose a new first day.");
  return { slug, answers, plan: readPlan(b.plan, pool), offerId, travellers, lead, email, phone, hotels, tables, tickets, notes: str(b.notes, 600) };
}

/* ---------- The price ---------- */
export interface Priced {
  currency: string;
  total: number;
  rate?: string;
  lines: OrderLine[];
  offer?: Offer;
  option: Option;
  country: string;
}

const day = (date?: string) => (date ? new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");

export async function priceOrder(input: OrderInput): Promise<Priced> {
  const pool = poolFor(input.slug);
  const option = buildOption(input.plan, input.answers, pool);
  const items = bookables(option, input.answers, pool);
  const offer = input.offerId ? await getOffer(input.offerId) : undefined;
  if (offer && new Date(offer.expires).getTime() < Date.now() + 3 * 60_000) throw bad("This fare has just expired. Search again for the latest prices.");
  if (offer && input.travellers.length) {
    const ids = new Set(offer.passengers.map((p) => p.id));
    if (input.travellers.length !== ids.size || input.travellers.some((t) => !ids.has(t.id))) throw bad("Traveller details don't match this flight. Choose the flight again.");
  }

  // One currency for the whole order: the flight's, or US$
  const currency = (offer?.currency ?? "USD").toUpperCase();
  const tripUsd = [...items.hotels.filter((h) => input.hotels.has(h.id)), ...items.tickets.filter((t) => input.tickets.has(t.id)), ...items.tables.filter((t) => input.tables.has(t.id))].reduce((s, x) => s + x.usd, 0);
  const fx = currency !== "USD" && tripUsd > 0 ? await usdRate(currency) : { rate: 1, date: "" };
  const cents = (usd: number) => minorUnits(String(usd * fx.rate), currency);

  const lines: OrderLine[] = [];
  if (offer) {
    const route = offer.slices.map((s) => `${s.from.code} → ${s.to.code}`).join(", ");
    lines.push({ kind: "flight", id: offer.id, name: `Flights ${route}`, detail: `${offer.airline} · ${offer.passengers.length} traveller${offer.passengers.length > 1 ? "s" : ""} · ${offer.slices.map((s) => day(s.departs.slice(0, 10))).join(" and ")}`, amount: minorUnits(offer.amount, offer.currency), estimate: false, status: "to_book" });
  }
  for (const h of items.hotels) {
    if (!input.hotels.has(h.id)) continue;
    const room = input.hotels.get(h.id);
    lines.push({
      kind: "hotel",
      id: h.id,
      name: hotelName(h, input.answers),
      detail: `${h.nights} night${h.nights > 1 ? "s" : ""}, ${day(h.checkIn)} → ${day(h.checkOut)} · ${h.rooms} room${h.rooms > 1 ? "s" : ""} for ${h.guests}${room ? ` · ${room}` : ""}`,
      amount: cents(h.usd),
      estimate: true,
      status: "to_book",
    });
  }
  for (const t of items.tables) {
    if (!input.tables.has(t.id)) continue;
    lines.push({ kind: "table", id: t.id, name: `Table at ${t.name}`, detail: `${day(t.date)} at ${input.tables.get(t.id) || t.time} · ${t.people} ${t.people > 1 ? "people" : "person"} · meal paid at the restaurant`, amount: cents(t.usd), estimate: false, status: "to_book" });
  }
  for (const t of items.tickets) {
    if (!input.tickets.has(t.id)) continue;
    lines.push({ kind: "ticket", id: t.id, name: `Tickets: ${t.name}`, detail: `${t.people} × ${t.label} (US$${t.unit} official price) · ${day(t.date)}`, amount: cents(t.usd), estimate: false, status: "to_book" });
  }
  const sub = lines.reduce((s, l) => s + l.amount, 0);
  if (agency.serviceFeePercent > 0 && sub > 0)
    lines.push({ kind: "fee", id: "fee", name: `Tos Tov service fee (${agency.serviceFeePercent}%)`, detail: "For booking and looking after your trip", amount: Math.round((sub * agency.serviceFeePercent) / 100), estimate: false, status: "booked" });

  return {
    currency,
    total: lines.reduce((s, l) => s + l.amount, 0),
    rate: fx.rate !== 1 ? `1 US$ = ${fx.rate} ${currency} (European Central Bank, ${fx.date})` : undefined,
    lines,
    offer,
    option,
    country: pool.name,
  };
}
