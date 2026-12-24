/* =============================================================
   TRIP PLANNER — BOOK THE WHOLE TRIP WITH TOS TOV
   Tos Tov works as the travel agency: the traveller pays Tos Tov
   once, and Tos Tov books everything for them.
   1. Flights: live fares from the traveller's own airport (Duffel,
      /api/flights), ranked Best / Cheapest / Fastest. Optional.
   2. Hotels, tables & tickets from the day-by-day plan (bookables.ts)
   3. Travellers: passport details (flights) or the lead guest
   4. Pay: the server prices the order (/api/quote), Stripe Checkout
      (/api/checkout); back here, /api/confirm books the flight and
      hands the rest to the team (/admin/orders).

   Two modes, one saved state (sessionStorage, per country):
   - "plan" (the planner page): the optional Flights block under the
     day-by-day plan, with the flight search in a pop-up. It also saves
     the chosen plan so the reservation page can rebuild it.
   - "reserve" (/plan/<country>/reserve): hotels, tables & tickets,
     travellers, then pay. Flights were chosen (or skipped) on the plan.
   ============================================================= */
import type { TripPool } from "@/lib/trip";
import { buildOption, type Answers, type Option } from "./model";
import { bookables, hotelName, type Bookables } from "./bookables";

interface Place {
  code: string;
  name: string;
  city: string;
  country: string;
  type: "airport" | "city";
}
interface Segment {
  from: string;
  to: string;
  departs: string;
  arrives: string;
  flight: string;
  carrier: string;
}
interface Slice {
  from: { code: string; city: string };
  to: { code: string; city: string };
  departs: string;
  arrives: string;
  duration: string;
  stops: number;
  segments: Segment[];
}
interface Offer {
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
interface Traveller {
  id: string;
  title: string;
  given_name: string;
  family_name: string;
  born_on: string;
  gender: string;
  email: string;
  phone_number: string;
}
interface Line {
  kind: "flight" | "hotel" | "table" | "ticket" | "fee";
  name: string;
  detail: string;
  amount: number;
  estimate: boolean;
  status?: string;
  ref?: string;
  note?: string;
}
interface Quote {
  currency: string;
  total: number;
  rate?: string;
  lines: Line[];
}
type Step = 0 | 1 | 2 | 3;
interface State {
  from?: Place;
  to?: Place;
  depart: string;
  ret: string;
  adults: number;
  children: number[];
  cabin: string;
  offer?: Offer;
  /** The traveller has their own flights. */
  noFlight?: boolean;
  travellers: Traveller[];
  /** First day of the trip, when the plan has no start date. */
  start?: string;
  /** Unticked items (everything is ticked by default). */
  off: string[];
  rooms: Record<string, string>;
  times: Record<string, string>;
  lead: { given: string; family: string };
  email: string;
  phone: string;
  notes: string;
  step: Step;
}
export interface BookContext {
  pool: TripPool;
  answers: Answers;
  option: Option;
}

/** What the reservation page needs to rebuild the chosen plan (saved by the planner). */
export interface SavedPlan {
  answers: Answers;
  plan: { key: string; title: string; blurb: string; stopIds: string[]; custom: Option["custom"]; eatSwap: Option["eatSwap"]; staySwap: Option["staySwap"] };
}
export const planKey = (slug: string) => `tostov-reserve-plan-${slug}`;

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const money = (amount: string | number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(amount));
/** Amount in the currency's smallest unit → "US$1,234.50" */
const minor = (amount: number, currency: string) => {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return money(amount / 10 ** digits, currency);
};
const usd = (n: number) => `US$${Math.round(n).toLocaleString("en-US")}`;
const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const today = () => new Date().toISOString().slice(0, 10);
/** "PT14H25M" → "14 h 25 min" */
const duration = (iso: string) => {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(iso);
  if (!m) return "";
  const h = Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0);
  return `${h ? `${h} h ` : ""}${m[3] ? `${Number(m[3])} min` : ""}`.trim();
};
const minutes = (iso: string) => {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(iso);
  return m ? Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
};
const flightMinutes = (o: Offer) => o.slices.reduce((s, x) => s + minutes(x.duration), 0);
const stopsOf = (o: Offer) => o.slices.reduce((s, x) => s + x.stops, 0);
/** Airline times are local to each airport: show them as written. */
const time = (iso: string) => iso.slice(11, 16);
const day = (iso?: string) =>
  iso ? new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "";
const plusDays = (a: string, b: string) => Math.round((Date.parse(`${b.slice(0, 10)}T00:00:00Z`) - Date.parse(`${a.slice(0, 10)}T00:00:00Z`)) / 864e5);

async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  const data = (await res.json().catch(() => ({ error: "The booking service isn't reachable right now." }))) as T & { error?: string };
  if (!res.ok || data.error) throw new Error(data.error ?? "Something went wrong.");
  return data;
}

const STEPS = ["Flights", "Hotels, tables & tickets", "Travellers", "Review and pay"];
/** Reservation page: the heading and the line under it, per step */
const STEP_HEADS: Record<number, [string, string]> = {
  1: ["Choose what we reserve", "Untick anything you'd rather book yourself. We reserve the rest and send every confirmation to you."],
  2: ["Who's travelling", "Names exactly as on each passport, and how we reach you."],
  3: ["Review and pay", "Check your trip once more. Nothing is booked until you pay."],
};
const CABINS: [string, string][] = [
  ["economy", "Economy"],
  ["premium_economy", "Premium economy"],
  ["business", "Business"],
  ["first", "First"],
];
type Sort = "best" | "price" | "time";

/** Rank fares: "best" weighs price (60%), time in the air (40%) and stops. */
function rank(offers: Offer[], sort: Sort): Offer[] {
  const minP = Math.min(...offers.map((o) => Number(o.amount)));
  const minT = Math.min(...offers.map(flightMinutes)) || 1;
  const score = (o: Offer) => (Number(o.amount) / minP) * 0.6 + (flightMinutes(o) / minT) * 0.4 + stopsOf(o) * 0.05;
  const by: Record<Sort, (o: Offer) => number> = { best: score, price: (o) => Number(o.amount), time: flightMinutes };
  return [...offers].sort((a, b) => by[sort](a) - by[sort](b));
}

export function initBooking(
  host: HTMLElement,
  slug: string,
  ctx: () => BookContext | null,
  mode: "plan" | "reserve" = "plan",
): { update: () => void } {
  const plan = mode === "plan";
  const section = host.querySelector<HTMLElement>(plan ? "[data-flights]" : "[data-book]")!;
  const body = section.querySelector<HTMLElement>(plan ? "[data-flights-body]" : "[data-book-body]")!;
  const stepsEl = section.querySelector<HTMLElement>("[data-book-steps]") ?? document.createElement("ol");
  // Plan mode: the flight search lives in a pop-up inside the Flights block
  const dialog = section.querySelector<HTMLDialogElement>("[data-flights-dialog]");
  const dialogBody = section.querySelector<HTMLElement>("[data-flights-dialog-body]");
  const KEY = `tostov-book-v2-${slug}`;

  let st: State = load();
  let offers: Offer[] = [];
  let sort: Sort = "best";
  let status = "";
  let busy = false;
  let lastPlan = "";
  let quote: Quote | null = null;

  function fresh(): State {
    return { depart: "", ret: "", adults: 1, children: [], cabin: "economy", travellers: [], off: [], rooms: {}, times: {}, lead: { given: "", family: "" }, email: "", phone: "", notes: "", step: 0 };
  }
  function load(): State {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      if (s && typeof s === "object") return { ...fresh(), ...(s as State) };
    } catch {
      /* start fresh */
    }
    return fresh();
  }
  const save = () => sessionStorage.setItem(KEY, JSON.stringify(st));
  const on = (id: string) => !st.off.includes(id);

  /* ---------- The trip's own dates and bookable items ---------- */
  const startOf = (c: BookContext) => c.answers.start ?? st.start ?? "";
  function trip(c: BookContext): { option: Option; answers: Answers; items: Bookables } {
    const start = startOf(c);
    const answers = start && start !== c.answers.start ? { ...c.answers, start } : c.answers;
    const option = answers === c.answers ? c.option : buildOption(c.option, answers, c.pool);
    return { option, answers, items: bookables(option, answers, c.pool) };
  }

  /** Everything the server needs to price the order (choices only: it works out the money itself). */
  function payload(c: BookContext): Record<string, unknown> {
    const { items } = trip(c);
    const slim = (m: Record<string, { name: string; area: string }>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { name: v.name, area: v.area }]));
    const o = c.option;
    const { notes: _notes, ...answers } = c.answers;
    return {
      slug,
      answers,
      start: startOf(c) || undefined,
      plan: { key: o.key, title: o.title, stopIds: o.stopIds, custom: o.custom.map((s) => ({ id: s.id, name: s.name, base: s.base })), eatSwap: slim(o.eatSwap), staySwap: slim(o.staySwap) },
      offerId: st.offer?.id,
      travellers: st.offer ? st.travellers : [],
      lead: st.lead,
      contact: { email: st.email, phone: st.phone },
      hotels: items.hotels.filter((h) => on(h.id)).map((h) => ({ id: h.id, room: st.rooms[h.id] ?? "" })),
      tables: items.tables.filter((t) => on(t.id)).map((t) => ({ id: t.id, time: st.times[t.id] ?? t.time })),
      tickets: items.tickets.filter((t) => on(t.id)).map((t) => t.id),
      notes: st.notes,
    };
  }

  /** Fill dates, people and the arrival airport from the plan (only what the traveller hasn't set). */
  function syncFromPlan(c: BookContext): void {
    const planKey = `${c.option.key}|${c.answers.start ?? ""}|${c.option.days.length}|${c.answers.people}`;
    if (planKey === lastPlan) return;
    lastPlan = planKey;
    quote = null;
    if (c.answers.start && (!st.depart || st.depart < today())) {
      st.depart = c.answers.start;
      st.ret = addDays(c.answers.start, c.option.days.length - 1);
    }
    if (!st.offer && st.adults + st.children.length !== c.answers.people) st.adults = Math.min(9, Math.max(1, c.answers.people));
    if (!st.to) {
      api<{ places: Place[] }>(`/api/places?q=${encodeURIComponent(c.pool.arrival.name)}`)
        .then(({ places }) => {
          if (!st.to && places[0]) {
            st.to = places[0];
            save();
            draw();
          }
        })
        .catch(() => {
          /* the search button explains what's missing */
        });
    }
  }

  /* ---------- Step 1: flights ---------- */
  function placeField(which: "from" | "to", label: string, hint: string): string {
    const p = st[which];
    return `<div class="bk-field bk-field--place">
      <label for="bk-${which}">${label}</label>
      <input id="bk-${which}" data-place="${which}" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="bk-${which}-list" aria-autocomplete="list"
        value="${p ? esc(`${p.city} (${p.code})`) : ""}" placeholder="${hint}" />
      <ul class="bk-sugg" id="bk-${which}-list" role="listbox" hidden></ul>
    </div>`;
  }

  function sliceHtml(s: Slice, label: string): string {
    const plus = plusDays(s.departs, s.arrives);
    return `<div class="bk-slice">
      <p class="bk-slice__label">${label} · ${esc(day(s.departs))}</p>
      <div class="bk-slice__row">
        <p class="bk-time"><strong>${esc(time(s.departs))}</strong><span>${esc(s.from.code)}</span></p>
        <div class="bk-line"><span>${esc(duration(s.duration))}</span><i aria-hidden="true"></i><span>${s.stops ? `${s.stops} stop${s.stops > 1 ? "s" : ""} · ${s.segments.slice(0, -1).map((g) => esc(g.to)).join(", ")}` : "Direct"}</span></div>
        <p class="bk-time"><strong>${esc(time(s.arrives))}${plus > 0 ? `<sup>+${plus}</sup>` : ""}</strong><span>${esc(s.to.code)}</span></p>
      </div>
    </div>`;
  }

  function offerHtml(o: Offer, i: number, opts: { chosen?: boolean; place?: number; tags?: string[] } = {}): string {
    const people = o.passengers.length;
    const tags = opts.tags?.length ? `<p class="bk-tags">${opts.tags.map((t) => `<span class="bk-tag bk-tag--${t.toLowerCase().replace(/\s+/g, "-")}">${t}</span>`).join("")}</p>` : "";
    return `<li class="bk-offer${opts.chosen ? " is-chosen" : ""}${opts.place === 1 ? " is-top" : ""}">
      ${opts.place ? `<span class="bk-rank" aria-label="Rank ${opts.place}">${opts.place}</span>` : ""}
      <div class="bk-offer__air">${o.logo ? `<img src="${esc(o.logo)}" alt="" width="36" height="36" loading="lazy" />` : `<span class="bk-logo" aria-hidden="true">${esc(o.airline.charAt(0))}</span>`}<span>${esc(o.airline)}</span>${tags}</div>
      <div class="bk-offer__slices">${o.slices.map((s, k) => sliceHtml(s, k === 0 ? "Outbound" : "Return")).join("")}</div>
      <div class="bk-offer__buy">
        <p class="bk-price">${esc(money(o.amount, o.currency))}</p>
        <p class="bk-small">total for ${people} traveller${people > 1 ? "s" : ""}${o.refundable ? " · refundable" : o.refundable === false ? " · non-refundable" : ""}</p>
        ${opts.chosen ? "" : `<button type="button" class="bk-btn" data-pick-offer="${i}">Select</button>`}
      </div>
    </li>`;
  }

  function flightsStep(): string {
    const list = offers.length ? rank(offers, sort) : [];
    const best = offers.length ? rank(offers, "best")[0] : undefined;
    const cheapest = offers.length ? rank(offers, "price")[0] : undefined;
    const fastest = offers.length ? rank(offers, "time")[0] : undefined;
    const tagsFor = (o: Offer) => [o === best && "Best value", o === cheapest && "Cheapest", o === fastest && "Fastest", stopsOf(o) === 0 && "Direct"].filter((t): t is string => Boolean(t));
    const pick = (o: Offer | undefined, label: string) =>
      o ? `<button type="button" class="bk-pick${list[0] === o ? " is-on" : ""}" data-sort="${label === "Best value" ? "best" : label === "Cheapest" ? "price" : "time"}"><span>${label}</span><strong>${esc(money(o.amount, o.currency))}</strong><small>${o.slices.map((x, k) => `${esc(duration(x.duration))} ${k ? "back" : "out"}`).join(" · ")} · ${stopsOf(o) ? (o.slices.every((x) => x.stops === o.slices[0].stops) ? `${o.slices[0].stops} stop${o.slices[0].stops > 1 ? "s" : ""} each way` : `${stopsOf(o)} stops in all`) : "direct"}</small></button>` : "";
    return `<form class="bk-search" data-bk-search novalidate>
        ${placeField("from", "Flying from", "Your city or airport, e.g. London")}
        ${placeField("to", "Flying to", "Arrival airport")}
        <div class="bk-field"><label for="bk-depart">Depart</label><input id="bk-depart" name="depart" type="date" min="${today()}" value="${esc(st.depart)}" required /></div>
        <div class="bk-field"><label for="bk-ret">Return</label><input id="bk-ret" name="ret" type="date" min="${esc(st.depart || today())}" value="${esc(st.ret)}" /></div>
        <div class="bk-field"><label for="bk-adults">Adults</label><input id="bk-adults" name="adults" type="number" min="1" max="9" value="${st.adults}" /></div>
        <div class="bk-field"><label for="bk-children">Children (2–17)</label><input id="bk-children" name="children" type="number" min="0" max="8" value="${st.children.length}" /></div>
        <div class="bk-field"><label for="bk-cabin">Cabin</label><select id="bk-cabin" name="cabin">${CABINS.map(([v, l]) => `<option value="${v}"${st.cabin === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <button type="submit" class="bk-btn bk-btn--big"${busy ? " disabled" : ""}>${busy ? "Searching airlines…" : "Find flights"}</button>
        ${st.children.length ? `<div class="bk-ages">${st.children.map((a, i) => `<label>Child ${i + 1} age <select data-child-age="${i}">${Array.from({ length: 16 }, (_, k) => k + 2).map((n) => `<option${n === a ? " selected" : ""}>${n}</option>`).join("")}</select></label>`).join("")}</div>` : ""}
      </form>
      <p class="bk-skip">${plan ? `Flights are optional. <button type="button" class="bk-link" data-no-flight>Skip flights and continue with my itinerary</button>` : `Already have flights? <button type="button" class="bk-link" data-no-flight>Skip: book hotels, tables &amp; tickets only</button>`}</p>
      ${
        offers.length
          ? `<div class="bk-picks" role="group" aria-label="Rank flights by">${pick(best, "Best value")}${pick(cheapest, "Cheapest")}${pick(fastest, "Fastest")}</div>
             <div class="bk-results__bar"><p><strong>${offers.length}</strong> live fares, ranked by <strong>${sort === "best" ? "best value" : sort === "price" ? "price" : "flight time"}</strong> · prices include taxes</p></div>
             <ol class="bk-offers">${list.slice(0, 15).map((o, k) => offerHtml(o, offers.indexOf(o), { place: k + 1, tags: tagsFor(o) })).join("")}</ol>`
          : ""
      }`;
  }

  /* ---------- Step 2: hotels, tables & tickets ---------- */
  function check(id: string, label: string): string {
    return `<input class="bk-check" type="checkbox" data-item="${id}" aria-label="${esc(label)}"${on(id) ? " checked" : ""} />`;
  }
  function extrasStep(c: BookContext): string {
    const start = startOf(c);
    const dateField = c.answers.start
      ? `<p class="bk-small">Trip dates from your plan: <strong>${esc(day(c.answers.start))} → ${esc(day(addDays(c.answers.start, c.option.days.length - 1)))}</strong></p>`
      : `<div class="bk-field bk-field--date"><label for="bk-start">First day of the trip</label><input id="bk-start" type="date" min="${today()}" value="${esc(start)}" data-start /></div>`;
    if (!start) return `${dateField}<p class="bk-small">Choose the first day of your trip to see the hotels, tables and tickets we can book.</p>${backLink(0, "Back to flights")}`;
    const { answers, items } = trip(c);
    const hotels = items.hotels.map((h) => {
      const name = hotelName(h, answers);
      return `<li class="bk-item${on(h.id) ? "" : " is-off"}">
        <label class="bk-item__main">${check(h.id, `Book ${name}`)}
          <span><strong>${esc(name)}</strong><small>${h.hotel ? esc(h.area) + " · " : "We choose a well-reviewed place that fits your budget · "}${h.nights} night${h.nights > 1 ? "s" : ""} · ${esc(day(h.checkIn))} → ${esc(day(h.checkOut))} · ${h.rooms} room${h.rooms > 1 ? "s" : ""} for ${h.guests}</small></span></label>
        ${h.roomTypes.length ? `<select class="bk-item__opt" data-room="${h.id}" aria-label="Room type for ${esc(name)}"><option value="">Any room that fits</option>${h.roomTypes.map((r) => `<option${st.rooms[h.id] === r ? " selected" : ""}>${esc(r)}</option>`).join("")}</select>` : ""}
        <p class="bk-item__price">${usd(h.usd)}<span class="bk-est">est.</span></p>
      </li>`;
    });
    const tables = items.tables.map(
      (t) => `<li class="bk-item${on(t.id) ? "" : " is-off"}">
        <label class="bk-item__main">${check(t.id, `Reserve a table at ${t.name}`)}
          <span><strong>${esc(t.name)}</strong><small>Day ${t.day} · ${esc(day(t.date))} · ${esc(t.slot)} · table for ${t.people}</small></span></label>
        <input class="bk-item__opt" type="time" data-time="${t.id}" value="${esc(st.times[t.id] ?? t.time)}" aria-label="Time for ${esc(t.name)}" />
        <p class="bk-item__price">${t.usd ? usd(t.usd) : "Free"}<small>meal paid there</small></p>
      </li>`,
    );
    const tickets = items.tickets.map(
      (t) => `<li class="bk-item${on(t.id) ? "" : " is-off"}">
        <label class="bk-item__main">${check(t.id, `Buy tickets for ${t.name}`)}
          <span><strong>${esc(t.name)}</strong><small>Day ${t.day} · ${esc(day(t.date))} · ${t.people} × US$${t.unit}, official price</small></span></label>
        <p class="bk-item__price">${usd(t.usd)}</p>
      </li>`,
    );
    const group = (title: string, note: string, rows: string[]) =>
      rows.length ? `<section class="bk-group"><h3 class="bk-h">${title}</h3><p class="bk-small">${note}</p><ul class="bk-items">${rows.join("")}</ul></section>` : "";
    return `${dateField}
      ${group("Hotels", "Charged at the plan's estimate. If the room costs less, we refund the difference; if it costs more, we ask you first.", hotels)}
      ${group("Restaurant tables", "We reserve the table; you pay for your meal at the restaurant.", tables)}
      ${group("Entrance tickets", "Bought at the official price, published in US$.", tickets)}
      ${items.payOnDay.length ? `<p class="bk-small">Paid on the day, in local money: ${items.payOnDay.map((p) => `${esc(p.name)} (${esc(p.price)})`).join(", ")}.</p>` : ""}
      ${!hotels.length && !tables.length && !tickets.length ? `<p class="bk-small">This plan has nothing else we can book.</p>` : ""}
      <div class="bk-actions">${backLink(0, "Back to flights")}<button type="button" class="bk-btn bk-btn--big" data-bk-step="2">Continue to travellers</button></div>`;
  }

  /* ---------- Step 3: travellers ---------- */
  function travellersStep(): string {
    const o = st.offer;
    const saved = new Map(st.travellers.map((t) => [t.id, t]));
    const passengers = o
      ? o.passengers
          .map((p, i) => {
            const t = saved.get(p.id);
            const kind = p.type === "adult" ? "Adult" : p.age !== undefined ? `Child, ${p.age}` : "Child";
            return `<fieldset class="bk-person" data-pid="${esc(p.id)}">
              <legend>Traveller ${i + 1} <span>${kind}</span></legend>
              <div class="bk-field"><label for="t${i}-title">Title</label><select id="t${i}-title" name="title" required>${["mr", "ms", "mrs", "miss", "dr"].map((v) => `<option value="${v}"${t?.title === v ? " selected" : ""}>${v === "miss" ? "Miss" : v.charAt(0).toUpperCase() + v.slice(1) + "."}</option>`).join("")}</select></div>
              <div class="bk-field"><label for="t${i}-given">First and middle names</label><input id="t${i}-given" name="given_name" autocomplete="${i ? "off" : "given-name"}" value="${esc(t?.given_name)}" required maxlength="40" /></div>
              <div class="bk-field"><label for="t${i}-family">Last name</label><input id="t${i}-family" name="family_name" autocomplete="${i ? "off" : "family-name"}" value="${esc(t?.family_name)}" required maxlength="40" /></div>
              <div class="bk-field"><label for="t${i}-born">Date of birth</label><input id="t${i}-born" name="born_on" type="date" max="${today()}" value="${esc(t?.born_on)}" required /></div>
              <div class="bk-field"><label for="t${i}-gender">Gender (as on passport)</label><select id="t${i}-gender" name="gender" required><option value="">Choose</option><option value="f"${t?.gender === "f" ? " selected" : ""}>Female</option><option value="m"${t?.gender === "m" ? " selected" : ""}>Male</option></select></div>
            </fieldset>`;
          })
          .join("")
      : `<fieldset class="bk-person bk-person--lead">
          <legend>Lead traveller <span>name for the bookings</span></legend>
          <div class="bk-field"><label for="bk-given">First name</label><input id="bk-given" name="lead_given" autocomplete="given-name" value="${esc(st.lead.given)}" required maxlength="40" /></div>
          <div class="bk-field"><label for="bk-family">Last name</label><input id="bk-family" name="lead_family" autocomplete="family-name" value="${esc(st.lead.family)}" required maxlength="40" /></div>
        </fieldset>`;
    return `${o ? `<ul class="bk-offers">${offerHtml(o, -1, { chosen: true })}</ul>` : ""}
      <form class="bk-people" data-bk-people novalidate>
        ${passengers}
        <fieldset class="bk-person">
          <legend>Contact for the booking</legend>
          <div class="bk-field"><label for="bk-email">Email</label><input id="bk-email" name="email" type="email" autocomplete="email" value="${esc(st.email)}" required /></div>
          <div class="bk-field"><label for="bk-phone">Phone, with country code</label><input id="bk-phone" name="phone" type="tel" autocomplete="tel" placeholder="+1 212 555 0100" value="${esc(st.phone)}" required /></div>
          <div class="bk-field bk-field--wide"><label for="bk-notes">Anything we should know? <span>(optional)</span></label><textarea id="bk-notes" name="notes" rows="3" maxlength="600" placeholder="Dietary needs, bed type, more tables at a restaurant you loved, late arrival…">${esc(st.notes)}</textarea></div>
        </fieldset>
        ${o ? `<p class="bk-small">Names must match each passport exactly. The airline receives these details to issue the tickets.</p>` : ""}
        <div class="bk-actions">${backLink(1, "Back to hotels, tables & tickets")}<button type="submit" class="bk-btn bk-btn--big">Review and pay</button></div>
      </form>`;
  }

  /* ---------- Step 4: review and pay (a trip voucher with a payment stub) ---------- */
  function payStep(c: BookContext | null): string {
    if (!quote) return `<p class="bk-small" role="status">${busy ? "Working out your total…" : ""}</p>${backLink(2, "Back to travellers")}`;
    const q = quote;
    const who = st.offer ? st.travellers.map((t) => `${t.given_name} ${t.family_name}`).join(", ") : `${st.lead.given} ${st.lead.family}`;
    const hasEst = q.lines.some((l) => l.estimate);
    const start = c ? startOf(c) : "";
    const days = c?.option.days.length ?? 0;
    const dates = start && days ? `${day(start)} to ${day(addDays(start, days - 1))}` : "";
    const lines = q.lines
      .map(
        (l) => `<li class="voucher__line">
          <span class="voucher__name">${esc(l.name)}<small>${esc(l.detail)}</small></span>
          <span class="voucher__amount">${l.amount ? esc(minor(l.amount, q.currency)) : "Free"}${l.estimate ? `<em class="voucher__est">estimate</em>` : ""}</span>
        </li>`,
      )
      .join("");
    return `<article class="voucher" aria-label="Your reservation">
        <div class="voucher__trip">
          ${days ? `<p class="voucher__when">${days} day${days > 1 ? "s" : ""}${start ? ` from ${esc(day(start))}` : ""}</p>` : ""}
          <h3 class="voucher__title">${esc(c?.option.title ?? "Your trip")}</h3>
          <dl class="voucher__facts">
            ${dates ? `<div><dt>Dates</dt><dd>${esc(dates)}</dd></div>` : ""}
            <div><dt>Travellers</dt><dd>${esc(who)}</dd></div>
            <div><dt>Confirmations go to</dt><dd>${esc(st.email)}</dd></div>
            ${st.notes ? `<div><dt>Your note</dt><dd>${esc(st.notes)}</dd></div>` : ""}
          </dl>
          <h4 class="voucher__h">What we reserve</h4>
          <ul class="voucher__lines">${lines}</ul>
          <p class="voucher__edit">${backLink(2, "Edit travellers")}${backLink(1, "Change what we reserve")}</p>
        </div>
        <div class="voucher__stub">
          <p class="voucher__label">Total to pay now</p>
          <p class="voucher__total">${esc(minor(q.total, q.currency))}</p>
          ${hasEst ? `<p class="voucher__fine">Prices marked estimate are not confirmed yet: we refund any difference if they cost less, and ask you before paying more.</p>` : ""}
          ${q.rate ? `<p class="voucher__fine">Hotels and tickets converted from US$ at ${esc(q.rate)}, so you pay in one currency.</p>` : ""}
          ${st.offer ? `<p class="voucher__fine">Fare held until ${esc(new Date(st.offer.expires).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}. If the airline can't issue the tickets, we refund the flight part at once.</p>` : ""}
          <button type="button" class="bk-btn bk-btn--big bk-btn--pay" data-bk-pay${busy ? " disabled" : ""}>${busy ? "Opening secure payment…" : q.total ? `Pay ${esc(minor(q.total, q.currency))} securely` : "Send my booking request"}</button>
          <p class="voucher__fine">Card payment is handled by Stripe; Tos Tov never sees your card number.</p>
        </div>
      </article>`;
  }

  // On the reservation page, flights are chosen on the plan page: link there instead of to a step
  const backLink = (step: Step, label: string) =>
    step === 0 && !plan
      ? `<a class="bk-link" href="/plan/${slug}/#book">Change flights on my plan</a>`
      : `<button type="button" class="bk-link" data-bk-step="${step}">${esc(label)}</button>`;

  /* ---------- Plan mode: the Flights block ---------- */
  function flightsSummary(): string {
    if (st.offer)
      return `<p class="bk-small">Your flights. You can still change them, or remove them and book your own.</p>
        <ol class="bk-offers">${offerHtml(st.offer, -1, { chosen: true })}</ol>
        <p class="bk-actions bk-actions--start"><button type="button" class="bk-btn" data-open-flights>Change flights</button><button type="button" class="bk-link" data-remove-flight>Remove flights</button></p>`;
    if (st.noFlight)
      return `<p>You're arranging your own flights. Your itinerary and reservations don't depend on them.</p>
        <p class="bk-actions bk-actions--start"><button type="button" class="bk-btn" data-open-flights>Book tickets with us instead</button></p>`;
    return `<p>Want us to book the flights too? Compare live fares from your own airport: airline, times, flight length, stops and price. It's optional: you can skip this and reserve the rest of your trip.</p>
      <p class="bk-actions bk-actions--start"><button type="button" class="bk-btn bk-btn--big" data-open-flights>Book tickets</button><button type="button" class="bk-link" data-no-flight>Skip flights</button></p>`;
  }
  /** Save the chosen plan so the reservation page can rebuild it. */
  function savePlan(c: BookContext): void {
    const o = c.option;
    const saved: SavedPlan = {
      answers: { ...c.answers, start: startOf(c) || c.answers.start },
      plan: { key: o.key, title: o.title, blurb: o.blurb, stopIds: o.stopIds, custom: o.custom, eatSwap: o.eatSwap, staySwap: o.staySwap },
    };
    sessionStorage.setItem(planKey(slug), JSON.stringify(saved));
  }

  function draw(): void {
    const c = ctx();
    if (c) syncFromPlan(c);
    if (plan) {
      if (c) savePlan(c);
      const msg = status ? `<p class="bk-status" role="alert">${esc(status)}</p>` : "";
      body.innerHTML = flightsSummary();
      if (dialogBody) dialogBody.innerHTML = msg + flightsStep();
      return;
    }
    stepsEl.innerHTML = STEPS.slice(1)
      .map((s, k) => {
        const i = k + 1;
        return `<li${i === Math.max(1, st.step) ? ' aria-current="step"' : ""} class="${i < st.step ? "is-done" : ""}"><span>${k + 1}</span>${s}</li>`;
      })
      .join("");
    const msg = status ? `<p class="bk-status" role="alert">${esc(status)}</p>` : "";
    // Reserve mode: flights were chosen or skipped on the plan page
    const step = Math.max(1, st.step);
    body.innerHTML = msg + (step === 0 || !c ? flightsStep() : step === 1 ? extrasStep(c) : step === 2 ? travellersStep() : payStep(c));
    // The section heading says what this step is for
    const head = STEP_HEADS[step];
    const title = section.querySelector<HTMLElement>("#book-title");
    const intro = section.querySelector<HTMLElement>(".book__intro");
    if (head && title) title.textContent = head[0];
    if (head && intro) intro.textContent = head[1];
  }

  function go(step: Step): void {
    st.step = step;
    status = "";
    save();
    draw();
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    if (step === 3) void getQuote();
  }

  async function getQuote(): Promise<void> {
    const c = ctx();
    if (!c) return;
    busy = true;
    quote = null;
    draw();
    try {
      quote = await api<Quote>("/api/quote", payload(c));
    } catch (err) {
      status = (err as Error).message;
    }
    busy = false;
    draw();
  }

  /* ---------- Airport search (combobox) ---------- */
  let timer = 0;
  let found: Place[] = [];
  let activeOpt = -1;
  function suggest(input: HTMLInputElement): void {
    const list = section.querySelector<HTMLUListElement>(`#${input.id}-list`)!;
    const q = input.value.trim();
    clearTimeout(timer);
    if (q.length < 2) {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    timer = window.setTimeout(async () => {
      try {
        found = (await api<{ places: Place[] }>(`/api/places?q=${encodeURIComponent(q)}`)).places;
      } catch (e) {
        found = [];
        status = (e as Error).message;
      }
      activeOpt = -1;
      list.innerHTML = found.length
        ? found.map((p, i) => `<li role="option" id="${input.id}-o${i}" data-opt="${i}" aria-selected="false"><strong>${esc(p.city)} (${esc(p.code)})</strong><span>${esc(p.type === "city" ? "All airports" : p.name)}${p.country ? ` · ${esc(p.country)}` : ""}</span></li>`).join("")
        : `<li class="bk-sugg__none">No airports found</li>`;
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }, 220);
  }
  function choose(input: HTMLInputElement, i: number): void {
    const p = found[i];
    if (!p) return;
    const which = input.dataset.place as "from" | "to";
    st[which] = p;
    input.value = `${p.city} (${p.code})`;
    const list = section.querySelector<HTMLUListElement>(`#${input.id}-list`)!;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    save();
  }

  section.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.place) {
      st[t.dataset.place as "from" | "to"] = undefined;
      suggest(t);
    }
  });
  section.addEventListener("keydown", (e) => {
    const t = e.target as HTMLInputElement;
    if (!t.dataset.place) return;
    const list = section.querySelector<HTMLUListElement>(`#${t.id}-list`)!;
    if (list.hidden || !found.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      activeOpt = (activeOpt + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length;
      list.querySelectorAll("[data-opt]").forEach((li, i) => li.setAttribute("aria-selected", String(i === activeOpt)));
      t.setAttribute("aria-activedescendant", `${t.id}-o${activeOpt}`);
    } else if (e.key === "Enter" && activeOpt >= 0) {
      e.preventDefault();
      choose(t, activeOpt);
    } else if (e.key === "Escape") {
      list.hidden = true;
      t.setAttribute("aria-expanded", "false");
    }
  });
  section.addEventListener("mousedown", (e) => {
    const li = (e.target as Element).closest<HTMLElement>("[data-opt]");
    if (!li) return;
    e.preventDefault();
    const input = section.querySelector<HTMLInputElement>(`#${li.closest("ul")!.id.replace(/-list$/, "")}`)!;
    choose(input, Number(li.dataset.opt));
  });
  section.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.matches("[data-child-age]")) st.children[Number(t.dataset.childAge)] = Number(t.value);
    if (t.name === "children") {
      const n = Math.min(8, Math.max(0, Number(t.value) || 0));
      st.children = Array.from({ length: n }, (_, i) => st.children[i] ?? 8);
      readSearch();
      draw();
    }
    if (t.name === "depart" && t.value) {
      readSearch();
      const ret = section.querySelector<HTMLInputElement>("#bk-ret");
      if (ret) ret.min = t.value;
    }
    save();
  });

  /* ---------- Hotels, tables & tickets: choices ---------- */
  section.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.matches("[data-item]")) {
      const id = (t as HTMLInputElement).dataset.item!;
      st.off = (t as HTMLInputElement).checked ? st.off.filter((x) => x !== id) : [...st.off, id];
      t.closest(".bk-item")?.classList.toggle("is-off", !(t as HTMLInputElement).checked);
    } else if (t.matches("[data-room]")) st.rooms[t.dataset.room!] = t.value;
    else if (t.matches("[data-time]")) st.times[t.dataset.time!] = t.value;
    else if (t.matches("[data-start]")) {
      st.start = t.value && t.value >= today() ? t.value : undefined;
      save();
      draw();
      return;
    } else return;
    quote = null;
    save();
  });

  function readSearch(): void {
    const f = section.querySelector<HTMLFormElement>("[data-bk-search]");
    if (!f) return;
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "";
    st.depart = v("depart");
    st.ret = v("ret");
    st.adults = Math.min(9, Math.max(1, Number(v("adults")) || 1));
    st.cabin = v("cabin") || "economy";
  }

  /* ---------- Steps ---------- */
  section.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    if (f.matches("[data-bk-search]")) {
      readSearch();
      status = "";
      if (!st.from || !st.to) status = "Choose both airports from the suggestions.";
      else if (!st.depart) status = "Choose a departure date.";
      else if (st.ret && st.ret < st.depart) status = "The return date must be after the departure date.";
      else if (st.adults + st.children.length > 9) status = "Up to 9 travellers per booking.";
      if (status) return draw();
      busy = true;
      offers = [];
      draw();
      try {
        offers = (await api<{ offers: Offer[] }>("/api/flights", { origin: st.from!.code, destination: st.to!.code, depart: st.depart, return: st.ret || undefined, adults: st.adults, children: st.children, cabin: st.cabin })).offers;
        if (!offers.length) status = "No flights found for these dates. Try other dates or a nearby airport.";
      } catch (err) {
        status = (err as Error).message;
      }
      busy = false;
      sort = "best";
      save();
      draw();
      section.querySelector(".bk-picks")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (f.matches("[data-bk-people]")) {
      if (!f.checkValidity()) {
        f.reportValidity();
        return;
      }
      const val = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "").trim();
      const phone = val("phone").replace(/[\s()-]/g, "");
      if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
        status = "Enter the phone number with the country code, starting with +.";
        return draw();
      }
      st.email = val("email");
      st.phone = phone;
      st.notes = val("notes");
      if (st.offer) {
        st.travellers = [...f.querySelectorAll<HTMLFieldSetElement>("[data-pid]")].map((fs) => {
          const v = (n: string) => (fs.querySelector<HTMLInputElement>(`[name="${n}"]`)?.value ?? "").trim();
          return { id: fs.dataset.pid!, title: v("title"), given_name: v("given_name"), family_name: v("family_name"), born_on: v("born_on"), gender: v("gender"), email: st.email, phone_number: phone };
        });
        st.lead = { given: st.travellers[0]?.given_name ?? "", family: st.travellers[0]?.family_name ?? "" };
      } else st.lead = { given: val("lead_given"), family: val("lead_family") };
      go(3);
    }
  });

  section.addEventListener("click", async (e) => {
    const t = e.target as Element;
    const pick = t.closest<HTMLButtonElement>("[data-pick-offer]");
    if (pick) {
      const o = offers[Number(pick.dataset.pickOffer)];
      if (!o) return;
      // keep names already typed when the same travellers choose another fare
      const ids = o.passengers.map((p) => p.id);
      st.travellers = st.travellers.map((tr, i) => ({ ...tr, id: ids[i] ?? tr.id })).slice(0, ids.length);
      st.offer = o;
      st.noFlight = false;
      quote = null;
      if (plan) {
        save();
        dialog?.close();
        draw();
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      } else go(1);
      return;
    }
    if (t.closest("[data-no-flight]")) {
      st.offer = undefined;
      st.noFlight = true;
      quote = null;
      if (plan) {
        save();
        dialog?.close();
        draw();
      } else go(1);
      return;
    }
    // Plan mode: open / close the flight pop-up, remove the chosen flights
    if (t.closest("[data-open-flights]")) {
      status = "";
      draw();
      dialog?.showModal();
      return;
    }
    if (t.closest("[data-close-flights]")) {
      dialog?.close();
      return;
    }
    if (t.closest("[data-remove-flight]")) {
      st.offer = undefined;
      st.noFlight = false;
      quote = null;
      save();
      draw();
      return;
    }
    const sortBtn = t.closest<HTMLButtonElement>("[data-sort]");
    if (sortBtn) {
      sort = sortBtn.dataset.sort as Sort;
      draw();
      return;
    }
    const step = t.closest<HTMLButtonElement>("[data-bk-step]");
    if (step) {
      go(Number(step.dataset.bkStep) as Step);
      return;
    }
    if (t.closest("[data-bk-pay]") && !busy) {
      const c = ctx();
      if (!c) return;
      busy = true;
      status = "";
      draw();
      try {
        const { url } = await api<{ url: string }>("/api/checkout", payload(c));
        location.assign(url);
        return;
      } catch (err) {
        status = (err as Error).message;
        if (/expired|search again|choose the flight again/i.test(status)) {
          st.offer = undefined;
          st.step = 0;
          offers = [];
        }
      }
      busy = false;
      save();
      draw();
    }
  });

  /* ---------- Back from Stripe: the order ---------- */
  const STATUS: Record<string, string> = { booked: "Booked", to_book: "We're booking this", refunded: "Refunded", unavailable: "Unavailable" };
  async function confirm(query: string): Promise<void> {
    const dlg = document.createElement("dialog");
    dlg.className = "booked";
    dlg.setAttribute("aria-labelledby", "booked-title");
    dlg.innerHTML = `<div class="booked__panel"><p class="booked__kicker">Booking</p><h2 id="booked-title">Confirming your payment…</h2><p>Please keep this page open while we book your flights.</p></div>`;
    document.body.append(dlg);
    dlg.showModal();
    const panel = dlg.querySelector<HTMLElement>(".booked__panel")!;
    for (let tries = 0; tries < 12; tries++) {
      try {
        const r = await api<{ status: string; order?: string; test?: boolean; currency: string; total: number; email?: string; promise?: string; lines?: Line[] }>(`/api/confirm?${query}`);
        if (r.status === "pending" || (r.status === "unpaid" && tries < 5)) {
          await new Promise((res) => setTimeout(res, 2000));
          continue;
        }
        const test = r.test ? `<p class="booked__test">Test mode: no real money was charged and nothing real was booked.</p>` : "";
        if (r.status === "paid" && r.lines) {
          const flight = r.lines.find((l) => l.kind === "flight");
          panel.innerHTML = `<p class="booked__kicker">✓ ${r.total ? "Paid" : "Request sent"} · order ${esc(r.order)}</p>
            <h2 id="booked-title">${flight?.status === "booked" ? "Your flights are booked" : "Thank you, we're on it"}</h2>
            ${flight?.ref ? `<p class="booked__ref">Airline booking reference <strong>${esc(flight.ref)}</strong></p>` : ""}
            <ul class="booked__lines">${r.lines
              .filter((l) => l.kind !== "fee")
              .map((l) => `<li class="is-${esc(l.status)}"><span><strong>${esc(l.name)}</strong><small>${esc(l.detail)}</small>${l.note ? `<small>${esc(l.note)}</small>` : ""}</span><em>${esc(STATUS[l.status ?? ""] ?? "")}</em></li>`)
              .join("")}</ul>
            ${r.total ? `<p>Total paid: <strong>${esc(minor(r.total, r.currency))}</strong>. A receipt is on its way to ${esc(r.email ?? "your email")}.</p>` : ""}
            <p>${esc(r.promise)} Keep your order number <strong>${esc(r.order)}</strong> for any questions.</p>${test}
            <button type="button" class="bk-btn bk-btn--big" data-close>Back to my trip</button>`;
          st = { ...fresh(), from: st.from, to: st.to, email: st.email, phone: st.phone, lead: st.lead };
          offers = [];
          quote = null;
          save();
        } else
          panel.innerHTML = `<p class="booked__kicker">Not paid</p><h2 id="booked-title">The payment didn't go through</h2><p>Nothing was charged. You can try again.</p>${test}<button type="button" class="bk-btn bk-btn--big" data-close>Back to payment</button>`;
        break;
      } catch (err) {
        panel.innerHTML = `<p class="booked__kicker">Something went wrong</p><h2 id="booked-title">We couldn't check the payment</h2><p>${esc((err as Error).message)}</p><button type="button" class="bk-btn bk-btn--big" data-close>Close</button>`;
        break;
      }
    }
    dlg.addEventListener("click", (e) => {
      if ((e.target as Element).closest("[data-close]")) {
        dlg.close();
        dlg.remove();
        draw();
        section.scrollIntoView({ block: "start" });
      }
    });
  }

  const params = new URLSearchParams(location.search);
  const param = params.get("booking");
  const freeOrder = params.get("order");
  if (param || freeOrder) {
    history.replaceState(null, "", location.pathname);
    if (param === "cancelled") status = "Payment cancelled: nothing was charged. Your choices are still here.";
    else if (param && /^cs_(test|live)_[A-Za-z0-9]+$/.test(param)) void confirm(`session_id=${encodeURIComponent(param)}`);
    else if (freeOrder && /^TT-[A-Z0-9]{8}$/.test(freeOrder)) void confirm(`order=${encodeURIComponent(freeOrder)}`);
  }

  draw();
  // Opened (or refreshed) on "Review and pay": fetch the total now, not only
  // when arriving from the previous step
  if (!plan && !param && !freeOrder && Math.max(1, st.step) === 3) void getQuote();
  return { update: draw };
}
