/* =============================================================
   TRIP PLANNER — MODEL (no DOM here)
   Turns the questionnaire answers into itinerary options:
   1. score every place against the answers
   2. pick as many places as fit in the trip, best first
   3. order them into a round trip from the arrival city
   4. split the route into days with clock times, respecting
      published opening hours (and closing days, if a start
      date is given)
   5. add food + stays (the traveller's swaps win) and estimate
      a budget for each day
   Travel times and most costs are ESTIMATES (see trips.ts);
   entrance fees come from the official ticket lists only.
   ============================================================= */
import type { PoolSpot, PoolStop, TripPool } from "@/lib/trip";
import type { Budget, Interest } from "@/data/trips";
import { parseQuery } from "./words";

/* ---------- Answers from the questionnaire ---------- */
export type Party = "solo" | "couple" | "family" | "friends" | "other";
export type PlacePref = "cities" | "regions" | "famous" | "hidden" | "mix" | "other";
export type StayType = "hotel" | "resort" | "hostel" | "guesthouse" | "other";
/** A budget level, or "custom" = the traveller's own amount per person per day. */
export type BudgetChoice = Budget | "custom";
/** Questions with an "Other" answer written in the traveller's own words. */
export type NoteKey = "party" | "interests" | "places" | "budget" | "stay";
export type Pace = "relaxed" | "balanced" | "packed";

export interface Answers {
  days: number;
  /** First day of the trip, YYYY-MM-DD (optional: enables closing-day checks). */
  start?: string;
  party: Party;
  people: number;
  interests: Interest[];
  places: PlacePref[];
  budget: BudgetChoice;
  /** US$ per person per day, when budget is "custom". */
  customBudget?: number;
  stay: StayType[];
  pace: Pace;
  /** "Other" answers, in the traveller's words. */
  notes?: Partial<Record<NoteKey, string>>;
  /** Refine: favour places closer together. */
  lessTravel?: boolean;
}

/* ---------- Budget helpers ---------- */
type Costs = TripPool["costs"]["economy"];
const perDay = (c: Costs) => c.stay / 2 + c.food + c.local + c.other;

/** Daily cost estimates for these answers (a custom amount scales the moderate level). */
export function dailyCosts(a: Answers, pool: TripPool): Costs {
  if (a.budget !== "custom") return pool.costs[a.budget];
  const m = pool.costs.moderate;
  const f = Math.max(10, a.customBudget ?? perDay(m)) / perDay(m);
  return { stay: m.stay * f, food: m.food * f, local: m.local * f, other: m.other * f };
}

/** The budget level closest to the answers (for transport class, hotel choice). */
export function costTier(a: Answers, pool: TripPool): Budget {
  if (a.budget !== "custom") return a.budget;
  const v = a.customBudget ?? 0;
  const tiers: Budget[] = ["economy", "moderate", "luxury"];
  return tiers.reduce((best, t) => (Math.abs(perDay(pool.costs[t]) - v) < Math.abs(perDay(pool.costs[best]) - v) ? t : best));
}

/** What the "Other" answers ask for (interests, quiet, famous...). */
function wishes(a: Answers) {
  const n = a.notes ?? {};
  return parseQuery([n.party, n.interests, n.places, n.stay].filter(Boolean).join(" · "));
}

/* ---------- An itinerary ---------- */
export type Mode = "local" | "road" | "train" | "flight";

export interface Leg {
  from: string;
  to: string;
  /** Straight-line distance, km. */
  km: number;
  /** Estimated distance by road / rail, km (straight line × 1.3). */
  routeKm: number;
  hours: number;
  mode: Mode;
  boat: boolean;
}

export interface Visit {
  type: "visit";
  stop: PoolStop;
  hours: number;
  /** Clock times, minutes after midnight (estimates). */
  start: number;
  end: number;
  /** Published hours used for this day, if known. */
  window?: { open: number; close: number };
  /** Something the traveller should know (shortened, closed...). */
  note?: string;
  evening?: boolean;
}

export type Item = { type: "arrive"; city: string } | { type: "travel"; leg: Leg; final?: boolean } | Visit | { type: "free"; base: string };

export interface SpotPick {
  spot: PoolSpot;
  /** What a swap is keyed by: the suggested spot's name, or "base:<town>" when nothing was suggested. */
  key: string;
  slot: string;
  /** e.g. closed on this trip day (from the published hours). */
  note?: string;
}

export interface Day {
  n: number;
  /** Where you sleep (or end the day). */
  base: string;
  /** YYYY-MM-DD when a start date was given. */
  date?: string;
  items: Item[];
  used: number;
  evening: boolean;
  eat: SpotPick[];
  stay?: SpotPick;
  cost: DayCost;
}

export interface DayCost {
  stay: number;
  meals: number;
  fees: number;
  transport: number;
  other: number;
  total: number;
  /** Official fees published in another currency (not converted). */
  localFees: { name: string; price: string }[];
  /** Places whose entrance fee we could not verify (not counted). */
  unverified: string[];
}

/** What defines an option (kept for the visit; everything else is rebuilt from it). */
export interface OptionPlan {
  key: string;
  title: string;
  blurb: string;
  stopIds: string[];
  /** The traveller's own places. */
  custom: PoolStop[];
  /** Id in "Your saved trips", once saved. */
  savedId?: string;
  /** Restaurant / café swaps: key (see SpotPick) → chosen spot. */
  eatSwap: Record<string, PoolSpot>;
  /** Stay swaps: key → chosen spot. */
  staySwap: Record<string, PoolSpot>;
}

export interface Option extends OptionPlan {
  days: Day[];
  /** True when the chosen places need more days than the trip has. */
  tooLong: boolean;
  total: number;
  travelHours: number;
  /** Towns you sleep in, in order. */
  towns: string[];
  /** Two strongest interests across the places, for the card. */
  tags: Interest[];
}

/* =============================================================
   DISTANCES AND TRAVEL TIME (estimates)
   ============================================================= */
const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversine(a: [number, number], b: [number, number]): number {
  const dLat = rad(b[1] - a[1]);
  const dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const half = (h: number) => Math.max(0.5, Math.round(h * 2) / 2);

interface Point {
  name: string;
  base: string;
  at: [number, number];
  boat?: boolean;
}

function legBetween(a: Point, b: Point, pool: TripPool): Leg {
  const km = haversine(a.at, b.at);
  const routeKm = Math.round((km * 1.3) / 5) * 5;
  const boat = Boolean(b.boat && a.base !== b.base) || Boolean(a.boat && a.base !== b.base);
  let mode: Mode;
  let hours: number;
  if (a.base === b.base && km < 60) {
    mode = "local";
    hours = 0.25 + (km * 1.3) / 30;
  } else if (routeKm > pool.flyOver) {
    mode = "flight";
    // Airport time (check-in, transfers) + time in the air
    hours = 3 + km / 700;
  } else {
    mode = pool.ground;
    hours = routeKm / pool.speed;
  }
  if (boat) hours += 1.5;
  return { from: a.name, to: b.name, km: Math.round(km), routeKm, hours: half(hours), mode, boat };
}

/* =============================================================
   1. SCORE A PLACE
   ============================================================= */
export function scoreStop(stop: PoolStop, a: Answers, pool: TripPool): number {
  let s = 1;
  const w = wishes(a);
  for (const i of stop.interests) if (a.interests.includes(i) || w.interests.includes(i)) s += 3;
  // "Other" answers in their own words
  if (w.quiet && stop.kind === "gem") s += 2.5;
  if (w.famous && stop.kind === "icon") s += 2.5;
  if (w.city && stop.setting === "city") s += 2;
  if (w.countryside && stop.setting === "region") s += 2;
  const hay = `${stop.name} ${stop.base} ${stop.area} ${stop.summary}`.toLowerCase();
  for (const word of w.words) if (hay.includes(word)) s += 3;
  const p = a.places;
  if (p.includes("famous") && stop.kind === "icon") s += 2.5;
  if (p.includes("hidden") && stop.kind === "gem") s += 2.5;
  if (p.includes("cities") && stop.setting === "city") s += 2;
  if (p.includes("regions") && stop.setting === "region") s += 2;
  if (p.includes("mix")) s += 1;

  const has = (i: Interest) => stop.interests.includes(i);
  if (a.party === "family") s += (has("beaches") || has("nature") ? 1 : 0) - (has("nightlife") ? 1.5 : 0);
  if (a.party === "couple") s += has("relaxation") || has("beaches") ? 1 : 0;
  if (a.party === "friends") s += has("nightlife") || has("adventure") ? 1 : 0;
  if (a.party === "solo") s += has("local") || has("culture") ? 1 : 0;

  // Short trips favour places near the arrival city
  const km = haversine(pool.arrival.at, stop.at);
  s -= km / (a.days <= 5 ? 500 : 1500);
  if (a.lessTravel) s -= km / 300;
  return s;
}

/* =============================================================
   2–3. ORDER STOPS INTO A ROUND TRIP
   Nearest neighbour from the arrival city, then 2-opt to remove
   crossings. Stops in the same town stay together.
   ============================================================= */
function orderRoute(stops: PoolStop[], pool: TripPool): PoolStop[] {
  if (stops.length < 2) return [...stops];
  const start = pool.arrival.at;
  const left = [...stops];
  const route: PoolStop[] = [];
  let at = start;
  while (left.length) {
    let best = 0;
    for (let i = 1; i < left.length; i++) if (haversine(at, left[i].at) < haversine(at, left[best].at)) best = i;
    const [next] = left.splice(best, 1);
    route.push(next);
    at = next.at;
  }
  const pts = () => [start, ...route.map((s) => s.at), start];
  const dist = (p: [number, number][]) => p.slice(1).reduce((sum, q, i) => sum + haversine(p[i], q), 0);
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const before = dist(pts());
        const flipped = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
        const old = route.splice(0, route.length, ...flipped);
        if (dist(pts()) + 0.5 < before) improved = true;
        else route.splice(0, route.length, ...old);
      }
    }
  }
  return route;
}

/* =============================================================
   OPENING HOURS
   ============================================================= */
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const clock = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
const DAY_NAMES = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];

/** Date of trip day n (1-based), or undefined without a start date. */
function dateOf(a: Answers, n: number): string | undefined {
  if (!a.start || !/^\d{4}-\d{2}-\d{2}$/.test(a.start)) return undefined;
  const d = new Date(`${a.start}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n - 1);
  return d.toISOString().slice(0, 10);
}
const weekdayOf = (date?: string) => (date ? new Date(`${date}T12:00:00Z`).getUTCDay() : null);

/** Hours on a weekday: a window, "closed", or null (unknown). Without a date: the usual hours. */
export function windowOn(stop: PoolStop, weekday: number | null): { open: number; close: number } | "closed" | null {
  if (!stop.open?.length) return null;
  const period = weekday === null ? [...stop.open].sort((x, y) => y.days.length - x.days.length)[0] : stop.open.find((p) => p.days.includes(weekday));
  if (!period) return "closed";
  const open = toMin(period.open);
  let close = toMin(period.close);
  if (close <= open) close += 1440; // after midnight
  return { open, close };
}

/** "Closed on Fridays" style text, if the place has regular closing days. */
export function closedText(stop: PoolStop): string {
  if (!stop.open?.length) return "";
  const openDays = new Set(stop.open.flatMap((p) => p.days));
  const closed = [0, 1, 2, 3, 4, 5, 6].filter((d) => !openDays.has(d));
  return closed.length ? `Closed on ${closed.map((d) => DAY_NAMES[d]).join(" and ")}` : "";
}

/* =============================================================
   4. SPLIT THE ROUTE INTO DAYS (with clock times)
   ============================================================= */
const DAY_HOURS: Record<Pace, number> = { relaxed: 6, balanced: 8.5, packed: 11 };
const VISIT_FACTOR: Record<Pace, number> = { relaxed: 1.2, balanced: 1, packed: 0.85 };
/** The day starts at 8:00; "used" hours run from there. */
const DAY_START = 8 * 60;

const emptyCost = (): DayCost => ({ stay: 0, meals: 0, fees: 0, transport: 0, other: 0, total: 0, localFees: [], unverified: [] });

function schedule(route: PoolStop[], a: Answers, pool: TripPool): Day[] {
  const limit = DAY_HOURS[a.pace];
  const arrival: Point = { name: pool.arrival.name, base: pool.arrival.name, at: pool.arrival.at };
  const days: Day[] = [];
  const newDay = (base: string): Day => ({
    n: days.length + 1,
    base,
    date: dateOf(a, days.length + 1),
    items: [],
    used: 0,
    evening: false,
    eat: [],
    cost: emptyCost(),
  });
  let day = newDay(arrival.base);
  day.items.push({ type: "arrive", city: arrival.name });
  day.used = 2; // landing, transfer, check-in: plans start about 10:00
  let here: Point = arrival;

  const nextDay = () => {
    days.push(day);
    day = newDay(here.base);
  };
  const hasVisit = () => day.items.some((i) => i.type === "visit");

  const queue = [...route];
  const tries = new Map<string, number>();
  let guard = 0;
  while (queue.length && guard++ < 400) {
    const stop = queue[0];
    const attempt = (tries.get(stop.id) ?? 0) + 1;
    tries.set(stop.id, attempt);
    const stubborn = attempt > 8; // give up on hours after a week of tries: place it and warn

    const leg = here.name === stop.name ? null : legBetween(here, stop, pool);
    const t = leg?.hours ?? 0;
    let v = half(stop.hours * VISIT_FACTOR[a.pace]);

    // An evening show already ended the day, or today is full
    if (day.evening || (day.used > 0 && hasVisit() && day.used + t + v > limit * 1.1)) {
      nextDay();
      continue;
    }

    // Travel first (a long journey can take the whole day)
    if (leg) {
      if (day.used + t > limit * 1.25 && day.used > 2.5) {
        nextDay();
        continue;
      }
      day.items.push({ type: "travel", leg });
      day.used += t;
      day.base = stop.base;
      here = stop;
      if (day.used + v > limit * 1.15 && day.used >= 2.5) {
        nextDay();
        continue;
      }
    }

    // Opening hours on this day
    const w = windowOn(stop, weekdayOf(day.date));
    let note: string | undefined;
    if (w === "closed" && !stubborn) {
      nextDay();
      continue;
    }
    let start = DAY_START + day.used * 60;
    let evening = false;
    if (w && w !== "closed") {
      evening = w.open >= 17 * 60;
      if (start < w.open) {
        if (!evening) day.used += (w.open - start) / 60; // waiting for it to open
        start = w.open;
      }
      if (start + v * 60 > w.close) {
        const fits = Math.floor((w.close - start) / 30) / 2;
        if (fits >= 1 && (fits >= v * 0.6 || !hasVisit())) {
          v = fits;
          note = `Shortened to ${fits} h: it closes at ${clock(w.close)}`;
        } else if (!stubborn) {
          nextDay();
          continue;
        } else note = "Check the opening hours: this visit may not fit them";
      }
    } else if (w === "closed") note = "Closed on this day: move it or change this place";
    else if (stop.evening) {
      // No published hours, best in the evening (our planning choice): from about 7 PM
      evening = true;
      start = Math.max(start, 19 * 60);
    }

    day.items.push({
      type: "visit",
      stop,
      hours: v,
      start,
      end: start + v * 60,
      window: w && w !== "closed" ? w : undefined,
      note,
      evening,
    });
    if (evening) day.evening = true;
    else day.used += v;
    day.base = stop.base;
    here = stop;
    queue.shift();
  }

  // Back to the arrival city for the flight home
  if (here.base !== arrival.base || haversine(here.at, arrival.at) > 60) {
    const leg = legBetween(here, arrival, pool);
    if ((day.used + leg.hours > limit * 1.1 && day.used > 0) || day.evening) nextDay();
    day.items.push({ type: "travel", leg, final: true });
    day.used += leg.hours;
    day.base = arrival.base;
  }
  days.push(day);
  return days;
}

/** Pad a short itinerary with free days where it's nicest to linger. */
function padDays(days: Day[], target: number, a: Answers): Day[] {
  if (days.length >= target) return days;
  const weight = new Map<string, number>();
  for (const d of days)
    for (const it of d.items) {
      if (it.type !== "visit") continue;
      const relaxBonus = it.stop.interests.some((i) => i === "relaxation" || i === "beaches") && a.pace === "relaxed" ? 3 : 0;
      weight.set(d.base, (weight.get(d.base) ?? 0) + it.hours + relaxBonus);
    }
  const bases = [...weight.entries()].sort((x, y) => y[1] - x[1]).map(([b]) => b);
  if (!bases.length) bases.push(days[0].base);
  const out = [...days];
  let k = 0;
  while (out.length < target) {
    const base = bases[k % bases.length];
    let at = -1;
    for (let i = 0; i < out.length - 1; i++) if (out[i].base === base) at = i;
    if (at === -1) at = Math.max(0, out.length - 2);
    out.splice(at + 1, 0, { n: 0, base, items: [{ type: "free", base }], used: 0, evening: false, eat: [], cost: emptyCost() });
    k++;
  }
  return out;
}

/**
 * Free days shift the dates, so a place may now fall on its closing day.
 * Swap that day with a free day in the same town when possible; otherwise
 * the visit gets a note.
 */
function fixClosedDays(days: Day[], a: Answers): void {
  if (!dateOf(a, 1)) return;
  const closedIn = (d: Day, n: number) =>
    d.items.some((it) => it.type === "visit" && windowOn(it.stop, weekdayOf(dateOf(a, n))) === "closed");
  for (let i = 0; i < days.length; i++) {
    if (!closedIn(days[i], i + 1)) continue;
    const j = days.findIndex((d, k) => d.items[0]?.type === "free" && d.base === days[i].base && !closedIn(days[i], k + 1));
    if (j !== -1) [days[i], days[j]] = [days[j], days[i]];
  }
  days.forEach((d, i) => {
    d.date = dateOf(a, i + 1);
    for (const it of d.items)
      if (it.type === "visit" && windowOn(it.stop, weekdayOf(d.date)) === "closed") it.note = `${closedText(it.stop)}: move it to another day or change this place`;
  });
}

/* =============================================================
   5. FOOD, STAY AND BUDGET FOR EACH DAY
   ============================================================= */
const STAY_FACTOR: Record<StayType, number> = { hostel: 0.45, guesthouse: 0.7, hotel: 1, resort: 1.5, other: 1 };

/** Area names that match a town's food / stay tips. */
export function areasFor(base: string, pool: TripPool): string[] {
  const names = new Set<string>([base]);
  for (const s of pool.stops) if (s.base === base) s.spots.forEach((n) => names.add(n));
  if (base === pool.arrival.name) pool.arrival.spots.forEach((n) => names.add(n));
  return [...names];
}
export const inArea = (spot: PoolSpot, areas: string[]) => areas.some((n) => n.toLowerCase() === spot.area.toLowerCase());

function pickStay(base: string, a: Answers, pool: TripPool): PoolSpot | undefined {
  const areas = areasFor(base, pool);
  const options = pool.stay.filter((s) => inArea(s, areas));
  // A checked hotel only when it suits the budget level and one of the chosen stay types
  const tier = costTier(a, pool);
  const fits = options.find((s) => s.fit && s.fit.tiers.includes(tier) && a.stay.some((t) => s.fit!.types.includes(t)));
  return fits ?? options.find((s) => !s.explore);
}

/** Closes by mid-afternoon (e.g. a morning market)? */
const morningOnly = (s: PoolSpot) => {
  const p = s.explore?.hours?.periods?.[0];
  if (p) return toMin(p.close) > toMin(p.open) && toMin(p.close) <= 15 * 60;
  // Text-only hours, e.g. "Business hours: 9:00 AM – 2:00 PM": read the closing time
  const times = [...(s.explore?.hours?.lines[0] ?? "").matchAll(/(\d{1,2}):(\d{2}) (AM|PM)/g)];
  if (times.length < 2) return false;
  const [, h, m, ap] = times[times.length - 1];
  const close = ((Number(h) % 12) + (ap === "PM" ? 12 : 0)) * 60 + Number(m);
  return close > 0 && close <= 15 * 60;
};

function pickEat(base: string, pool: TripPool, used: Set<string>): PoolSpot[] {
  const areas = areasFor(base, pool);
  const local = pool.eat.filter((s) => inArea(s, areas));
  const fresh = local.filter((s) => !used.has(s.name));
  const list = (fresh.length ? fresh : local).slice(0, 2);
  if (!list.length) list.push(...pool.eat.filter((s) => /^all over/i.test(s.area) && !used.has(s.name)).slice(0, 1));
  list.forEach((s) => used.add(s.name));
  // Morning markets go first (breakfast / lunch)
  return list.sort((x, y) => Number(morningOnly(y)) - Number(morningOnly(x)));
}

function slotFor(spot: PoolSpot, i: number): string {
  if (morningOnly(spot)) return "Breakfast or lunch";
  if (spot.explore?.type === "cafe") return "Café stop";
  return i === 0 ? "Lunch" : "Dinner";
}

function costDays(days: Day[], a: Answers, pool: TripPool): void {
  const c = dailyCosts(a, pool);
  const tier = costTier(a, pool);
  const rooms = Math.ceil(a.people / 2);
  const stayFactor = a.stay.reduce((sum, t) => sum + STAY_FACTOR[t], 0) / Math.max(1, a.stay.length);
  const perKm = { economy: 0.03, moderate: 0.08, luxury: 0.25 }[tier];
  const flightClass = { economy: 1, moderate: 1.2, luxury: 2 }[tier];
  const paidGroups = new Set<string>();
  // One ticket shared by several places (e.g. the Angkor Pass): the price listed on any of them
  const groupFee = new Map<string, PoolStop>();
  for (const s of pool.stops) if (s.feeGroup && s.fee && !groupFee.has(s.feeGroup)) groupFee.set(s.feeGroup, s);

  days.forEach((d, i) => {
    const cost = emptyCost();
    const last = i === days.length - 1;
    cost.stay = last ? 0 : Math.round(c.stay * stayFactor * rooms);
    cost.meals = Math.round(c.food * a.people);
    cost.other = Math.round(c.other * a.people);
    let transport = c.local * a.people;
    for (const it of d.items) {
      if (it.type === "travel") {
        const { leg } = it;
        if (leg.mode === "flight") transport += (50 + leg.km * 0.05) * Math.sqrt(pool.costs.level) * flightClass * a.people;
        else if (leg.mode !== "local") transport += leg.routeKm * perKm * pool.costs.level * a.people;
        if (leg.boat) transport += 10 * pool.costs.level * a.people;
      }
      if (it.type === "visit") {
        if (it.stop.feeGroup && paidGroups.has(it.stop.feeGroup)) continue;
        if (it.stop.feeGroup) paidGroups.add(it.stop.feeGroup);
        const stop = (it.stop.feeGroup && groupFee.get(it.stop.feeGroup)) || it.stop;
        if (!stop.fee) cost.unverified.push(stop.name);
        else if (stop.fee.usd !== undefined) cost.fees += stop.fee.usd * a.people;
        else cost.localFees.push({ name: stop.name, price: stop.fee.price });
      }
    }
    cost.transport = Math.round(transport);
    cost.total = cost.stay + cost.meals + cost.fees + cost.transport + cost.other;
    d.cost = cost;
  });
}

/** Number the days, then add food, stays (with the traveller's swaps) and costs. */
function finish(days: Day[], a: Answers, pool: TripPool, plan: OptionPlan): Day[] {
  const usedEat = new Set<string>();
  days.forEach((d, i) => {
    d.n = i + 1;
    const suggested = pickEat(d.base, pool, usedEat);
    d.eat = suggested.map((spot, k) => {
      const chosen = plan.eatSwap[spot.name] ?? spot;
      return { spot: chosen, key: spot.name, slot: slotFor(chosen, k) };
    });
    const ownEat = plan.eatSwap[`base:${d.base}`];
    if (!d.eat.length && ownEat) d.eat = [{ spot: ownEat, key: `base:${d.base}`, slot: slotFor(ownEat, 0) }];
    // With a start date: warn when a restaurant's published hours say it's closed that day
    const wd = weekdayOf(d.date);
    if (wd !== null)
      for (const pick of d.eat) {
        const periods = pick.spot.explore?.hours?.periods;
        if (periods?.length && !periods.some((p) => p.days.includes(wd))) pick.note = `Closed on ${DAY_NAMES[wd]}: eat here on another day, or change it`;
      }

    if (i === days.length - 1) d.stay = undefined;
    else {
      const s = pickStay(d.base, a, pool);
      const key = s ? s.name : `base:${d.base}`;
      const chosen = plan.staySwap[key] ?? s;
      d.stay = chosen ? { spot: chosen, key, slot: "Stay" } : undefined;
    }
  });
  costDays(days, a, pool);
  return days;
}

/* =============================================================
   BUILD AN OPTION FROM ITS PLAN
   (also after the traveller changes, removes or adds a place)
   ============================================================= */
export function buildOption(plan: OptionPlan, a: Answers, pool: TripPool): Option {
  const all = [...pool.stops, ...plan.custom];
  const stops = plan.stopIds.map((id) => all.find((s) => s.id === id)).filter((s): s is PoolStop => Boolean(s));
  const route = orderRoute(stops, pool);
  const days = padDays(schedule(route, a, pool), a.days, a);
  fixClosedDays(days, a);
  finish(days, a, pool, plan);

  const travelHours = days.flatMap((d) => d.items).reduce((h, it) => h + (it.type === "travel" ? it.leg.hours : 0), 0);
  const towns = days.map((d) => d.base).filter((b, i, list) => b !== list[i - 1]);
  const count = new Map<Interest, number>();
  route.forEach((s) => s.interests.forEach((i, k) => count.set(i, (count.get(i) ?? 0) + (a.interests.includes(i) ? 3 : 1) - k * 0.1)));
  const tags = [...count.entries()].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([i]) => i);

  return {
    ...plan,
    stopIds: route.map((s) => s.id),
    // Keep only the traveller's places that are still in the plan
    custom: plan.custom.filter((c) => route.some((s) => s.id === c.id)),
    days,
    tooLong: days.length > a.days,
    total: days.reduce((sum, d) => sum + d.cost.total, 0),
    travelHours,
    towns,
    tags,
  };
}

/* =============================================================
   THE OPTIONS
   Each variant ranks places differently, then fills the trip.
   ============================================================= */
interface Variant {
  key: string;
  title: (pool: TripPool) => string;
  blurb: string;
  rank: (stop: PoolStop, base: number) => number;
  /** Only these places (when at least 2 qualify). */
  keep?: (stop: PoolStop) => boolean;
  /** Use at most this share of the places that would fit (slower trips). */
  share?: number;
  pace?: Pace;
  /** All places in one town: the town whose places suit the traveller best. */
  oneTown?: boolean;
}

const VARIANTS: Variant[] = [
  { key: "match", title: () => "Made for you", blurb: "The places that fit your interests best, in one smooth loop.", rank: (_s, b) => b },
  { key: "one", title: () => "One place", blurb: "Stay in one town and take your time with what is there, instead of moving from town to town.", rank: (_s, b) => b, oneTown: true },
  { key: "classic", title: (p) => `Classic ${p.name}`, blurb: "The famous sights only: the trip most first-timers dream of.", rank: (s, b) => b + (s.kind === "icon" ? 3 : 0), keep: (s) => s.kind === "icon" },
  { key: "hidden", title: () => "Off the beaten path", blurb: "Hidden gems and quieter places, away from the crowds.", rank: (s, b) => b + (s.kind === "gem" ? 3 : -1), keep: (s) => s.kind === "gem" },
  { key: "nature", title: () => "Wild & outdoors", blurb: "Nature, coast and adventure, away from the cities.", rank: (s, b) => b + (s.setting === "region" ? 2.5 : -1.5), keep: (s) => s.setting === "region" },
  { key: "slow", title: () => "Slow travel", blurb: "Fewer places and more time in each, with free days to wander.", rank: (_s, b) => b, share: 0.6, pace: "relaxed" },
  { key: "city", title: () => "City & culture", blurb: "Cities, food and culture, with short hops between them.", rank: (s, b) => b + (s.setting === "city" ? 2.5 : -1), keep: (s) => s.setting === "city" },
];

/** The town whose best places (as many as the trip has days) suit the traveller most. */
function bestTown(a: Answers, pool: TripPool): string {
  const byTown = new Map<string, number[]>();
  for (const s of pool.stops) byTown.set(s.base, [...(byTown.get(s.base) ?? []), scoreStop(s, a, pool)]);
  let best = pool.arrival.name;
  let bestScore = -Infinity;
  for (const [town, scores] of byTown) {
    const score = scores.sort((x, y) => y - x).slice(0, Math.max(1, a.days)).reduce((sum, n) => sum + n, 0);
    if (score > bestScore) [best, bestScore] = [town, score];
  }
  return best;
}

function fill(variant: Variant, a: Answers, pool: TripPool): string[] {
  const answers = variant.pace ? { ...a, pace: variant.pace } : a;
  const town = variant.oneTown ? bestTown(answers, pool) : null;
  const kept = town ? pool.stops.filter((s) => s.base === town) : variant.keep ? pool.stops.filter(variant.keep) : pool.stops;
  // One-town plans keep to their town even with a single place in it
  const candidates = town || kept.length >= 2 ? kept : pool.stops;
  const ranked = [...candidates]
    .map((s) => ({ s, r: variant.rank(s, scoreStop(s, answers, pool)) }))
    .sort((x, y) => y.r - x.r)
    .map((x) => x.s);
  const chosen: PoolStop[] = [];
  // "Less time travelling": stay in fewer towns (arrival city + ~1 per 3 days)
  const maxTowns = a.lessTravel ? Math.max(2, Math.ceil(a.days / 3)) : Infinity;
  const towns = new Set<string>([pool.arrival.name]);
  for (const stop of ranked) {
    if (!towns.has(stop.base) && towns.size >= maxTowns) continue;
    const trial = [...chosen, stop];
    if (schedule(orderRoute(trial, pool), answers, pool).length <= a.days) {
      chosen.push(stop);
      towns.add(stop.base);
    }
  }
  if (variant.share && chosen.length > 1) chosen.splice(Math.max(1, Math.round(chosen.length * variant.share)));
  // Very short trips: at least the best place, even if it runs over
  if (!chosen.length && ranked.length) chosen.push(ranked[0]);
  return chosen.map((s) => s.id);
}

export function makeOptions(a: Answers, pool: TripPool, max = 4): Option[] {
  const seen = new Set<string>();
  const options: Option[] = [];
  for (const v of VARIANTS) {
    if (options.length >= max) break;
    const ids = fill(v, a, pool);
    const key = [...ids].sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    // "One place" is titled with its town, e.g. "Just Siem Reap"
    const town = v.oneTown ? pool.stops.find((s) => s.id === ids[0])?.base : undefined;
    const title = town ? `Just ${town}` : v.title(pool);
    options.push(buildOption({ key: v.key, title, blurb: v.blurb, stopIds: ids, custom: [], eatSwap: {}, staySwap: {} }, a, pool));
  }
  return options;
}
