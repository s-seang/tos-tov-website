/* =============================================================
   TRIP PLANNER — VIEW
   Writes the results as HTML:
   - plan cards (each with its own colour) + comparison table
   - the opened plan's header (photos, numbers, actions)
   - the days: clock times, opening-hours checks, place details,
     food and stays, each with "Change this place"
   - the route map pins and the budget table
   - the "Change this place" chooser
   Every value from the data is escaped. Missing facts are
   written as "Information unavailable".
   ============================================================= */
import type { PoolSpot, PoolStop, TripPool } from "@/lib/trip";
import type { ExplorePlace } from "@/data/explore";
import type { Interest } from "@/data/trips";
import { clock, closedText, type Answers, type Day, type Item, type Leg, type Option, type OptionPlan, type SpotPick, type Visit } from "./model";
import type { Ranked } from "./search";

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

export const money = (n: number) => `US$${Math.round(n).toLocaleString("en-US")}`;
const NA = `<span class="na">Information unavailable</span>`;
const EST = `<span class="est" title="Rough planning estimate, not a quote">est.</span>`;
const OFFICIAL = `<span class="est official" title="From the official source">official</span>`;
const mapsLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const srcLink = (s?: { label: string; url: string }) =>
  s ? `<p class="src">Source: <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></p>` : "";
/** A live link that fills a gap we hold no checked fact for. */
const live = (q: string, text: string) => `<a href="${mapsLink(q)}" target="_blank" rel="noopener">${text} ↗</a>`;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
/** Hotel search with the night's dates (when the trip has dates). */
function roomsLink(where: string, date?: string): string {
  const q = new URLSearchParams({ ss: where });
  if (date) {
    const out = new Date(`${date}T12:00:00Z`);
    out.setUTCDate(out.getUTCDate() + 1);
    q.set("checkin", date);
    q.set("checkout", ymd(out));
  }
  return `https://www.booking.com/searchresults.html?${q}`;
}
/** Per-day estimates the food and stay boxes show. */
export interface DayHints {
  /** Rough cost of one meal for one person, US$. */
  meal: number;
  /** Rough cost of the night for the whole group, US$. */
  night: number;
  people: number;
  date?: string;
}
const hrs = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${h % 1 ? h.toFixed(1) : h} h`);
const LETTERS = ["A", "B", "C", "D"];

export const INTEREST_LABELS: Record<Interest, string> = {
  nature: "Nature",
  beaches: "Beaches",
  adventure: "Adventure",
  culture: "Culture",
  history: "History",
  shopping: "Shopping",
  nightlife: "Nightlife",
  food: "Food",
  local: "Local life",
  relaxation: "Relaxation",
};

const allStops = (o: Option, pool: TripPool) => [...pool.stops, ...o.custom];
const stopsOf = (o: Option, pool: TripPool) => o.stopIds.map((id) => allStops(o, pool).find((s) => s.id === id)).filter((s): s is PoolStop => Boolean(s));

/** Photo, or a lettered tile for the traveller's own places (no photo). */
function photo(stop: { image?: string; imageAlt?: string; name: string }, cls: string): string {
  return stop.image
    ? `<img class="${cls}" src="${esc(stop.image)}" alt="${esc(stop.imageAlt ?? "")}" loading="lazy" decoding="async" />`
    : `<span class="${cls} noimg" aria-hidden="true">${esc(stop.name.charAt(0).toUpperCase())}</span>`;
}

/* =============================================================
   PLAN CARDS
   ============================================================= */
/** The photo each card leads with: one the cards before it haven't used, when it can.
    The open plan's header leads with the same photo, so the zoom between them matches. */
export function cardLeads(options: Option[], pool: TripPool): (string | undefined)[] {
  const used = new Set<string>();
  return options.map((o) => {
    const pics = stopsOf(o, pool).filter((s) => s.image);
    const lead = (pics.find((s) => !used.has(s.image!)) ?? pics[0])?.image;
    if (lead) used.add(lead);
    return lead;
  });
}
/** Stops with photos, the lead photo first. */
function withLead(stops: PoolStop[], lead?: string): PoolStop[] {
  const pics = stops.filter((s) => s.image);
  const first = pics.find((s) => s.image === lead);
  return first ? [first, ...pics.filter((s) => s !== first)] : pics;
}

export function renderOptions(options: Option[], pool: TripPool, chosen: string | null, people: number): string {
  const cheapest = Math.min(...options.map((o) => o.total));
  const fewestHours = Math.min(...options.map((o) => o.travelHours));
  const leads = cardLeads(options, pool);
  return options
    .map((o, i) => {
      const stops = stopsOf(o, pool);
      const pics = withLead(stops, leads[i]);
      const lead = pics[0];
      const faces = pics.slice(1, 4);
      const more = stops.length - 1 - faces.length;
      const badges = [
        chosen === o.key ? `<span class="badge badge--chosen">✓ Your choice</span>` : "",
        options.length > 1 && o.total === cheapest ? `<span class="badge">Lowest cost</span>` : "",
        options.length > 1 && o.travelHours === fewestHours && o.total !== cheapest ? `<span class="badge">Least travel</span>` : "",
      ].join("");
      const places = o.stopIds.length;
      return `<button type="button" class="opt opt--${i}${chosen === o.key ? " is-chosen" : ""}" data-option="${i}" aria-describedby="opt-cost-${i}">
        <span class="opt__media" aria-hidden="true">${lead ? `<img src="${esc(lead.image)}" alt="" loading="lazy" decoding="async" />` : `<span class="opt__noimg"></span>`}</span>
        <span class="opt__shade" aria-hidden="true"></span>
        <span class="opt__top"><span class="opt__letter"><span class="dot dot--${i}"></span>Plan ${LETTERS[i]}</span><span class="badges">${badges}</span></span>
        <span class="opt__body">
          ${faces.length ? `<span class="opt__faces" aria-hidden="true">${faces.map((s) => `<img src="${esc(s.image)}" alt="" loading="lazy" />`).join("")}${more > 0 ? `<span>+${more}</span>` : ""}</span>` : ""}
          <span class="opt__title">${esc(o.title)}</span>
          <span class="opt__blurb">${esc(o.blurb)}</span>
          <span class="opt__stats"><span><strong>${o.days.length}</strong> days</span><span><strong>${places}</strong> place${places === 1 ? "" : "s"}</span><span><strong>${hrs(o.travelHours)}</strong> travel</span></span>
          <span class="opt__foot">
            <span class="opt__cost" id="opt-cost-${i}">${money(o.total)} <small>est. total${people > 1 ? ` for ${people}` : ""}</small></span>
            <span class="opt__go" aria-hidden="true">View plan <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          </span>
        </span>
      </button>`;
    })
    .join("");
}

/** The opened plan: big photos, the plan's name, its numbers and actions. */
export function renderHero(option: Option, pool: TripPool, a: Answers, chosen: boolean, final: boolean, index: number, count: number, saved: boolean, lead?: string): string {
  const pics = withLead(stopsOf(option, pool), lead).slice(0, 4);
  const places = option.stopIds.length;
  const loop = option.towns.length > 1 && option.towns[0] === option.towns[option.towns.length - 1];
  const towns = loop ? option.towns.slice(0, -1) : option.towns;
  const save = `<button type="button" class="phero__btn phero__btn--ghost" data-save aria-pressed="${saved}">${saved ? "★ Saved · update" : "☆ Save plan"}</button>`;
  const main = final
    ? `<button type="button" class="phero__btn" data-print>Print or save as PDF</button>`
    : chosen
      ? `<button type="button" class="phero__btn" data-finalize>Finalize my trip →</button>`
      : `<button type="button" class="phero__btn" data-choose>Choose this plan</button>`;
  const switcher =
    count > 1 && !final
      ? `<div class="phero__switch" role="group" aria-label="Switch plan">${Array.from({ length: count }, (_, i) => `<button type="button" data-switch="${i}" aria-pressed="${i === index}" aria-label="Plan ${LETTERS[i]}"><span class="dot dot--${i}"></span>${LETTERS[i]}</button>`).join("")}</div>`
      : "";
  return `<header class="phero phero--${index}">
      <div class="phero__media phero__media--${Math.max(pics.length, 1)}" aria-hidden="true">${pics.length ? pics.map((s) => `<img src="${esc(s.image)}" alt="" decoding="async" />`).join("") : `<span class="opt__noimg"></span>`}</div>
      <div class="phero__shade" aria-hidden="true"></div>
      <div class="phero__bar">
        <button type="button" class="phero__back" ${final ? "data-unfinal" : "data-back"}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>All plans</button>
        ${switcher}
      </div>
      <div class="phero__body">
        <p class="phero__kicker"><span class="dot dot--${index}"></span>${final ? "Your itinerary · " : ""}Plan ${LETTERS[index]} · ${esc(pool.name)}</p>
        <h2 class="phero__title" id="plan-title" tabindex="-1">${esc(option.title)}</h2>
        <p class="phero__blurb">${esc(option.blurb)} Starts and ends in ${esc(pool.arrival.name)}.</p>
        <p class="phero__route">${towns.map((t) => `<span>${esc(t)}</span>`).join("")}${loop ? `<span class="opt__loop">back to ${esc(option.towns[0])}</span>` : ""}</p>
        <div class="phero__row">
          <dl class="phero__stats">
            <div><dt>Days</dt><dd>${option.days.length}</dd></div>
            <div><dt>Places</dt><dd>${places}</dd></div>
            <div><dt>Travel</dt><dd>${hrs(option.travelHours)}</dd></div>
            <div><dt>Total ${EST}</dt><dd>${money(option.total)}${a.people > 1 ? ` <small>for ${a.people}</small>` : ""}</dd></div>
          </dl>
          <div class="phero__buttons">${save}<a class="phero__btn phero__btn--ghost" href="#book"><span aria-hidden="true">✈</span> Book this trip</a>${main}</div>
        </div>
      </div>
    </header>`;
}

/** Side-by-side comparison of all plans. */
export function renderCompare(options: Option[], pool: TripPool, people: number): string {
  if (options.length < 2) return "";
  const head = options.map((o, i) => `<th scope="col"><span class="dot dot--${i}"></span>Plan ${LETTERS[i]}<br /><small>${esc(o.title)}</small></th>`).join("");
  const row = (label: string, cell: (o: Option) => string) => `<tr><th scope="row">${label}</th>${options.map((o) => `<td>${cell(o)}</td>`).join("")}</tr>`;
  return `<details class="compare" open><summary>Compare the plans side by side</summary><div class="table-wrap"><table>
    <thead><tr><th scope="col"><span class="visually-hidden">What</span></th>${head}</tr></thead>
    <tbody>
      ${row("Places", (o) => stopsOf(o, pool).map((s) => esc(s.name)).join("<br />"))}
      ${row("Towns", (o) => o.towns.map(esc).join(" → "))}
      ${row("Style", (o) => o.tags.map((t) => INTEREST_LABELS[t]).join(", "))}
      ${row("Days", (o) => `${o.days.length}${o.tooLong ? " (over your trip)" : ""}`)}
      ${row("Time travelling", (o) => `${hrs(o.travelHours)} ${EST}`)}
      ${row("Entrance fees", (o) => `${money(o.days.reduce((s, d) => s + d.cost.fees, 0))} ${OFFICIAL}`)}
      ${row("Per person / day", (o) => `${money(o.total / people / o.days.length)} ${EST}`)}
      ${row("<strong>Total</strong>", (o) => `<strong>${money(o.total)}</strong> ${EST}`)}
    </tbody></table></div></details>`;
}

/* =============================================================
   ONE DAY
   ============================================================= */
const MODE_LABEL: Record<Leg["mode"], string> = { local: "Short local ride", road: "By road", train: "By train", flight: "Domestic flight" };
const MODE_ICON: Record<Leg["mode"], string> = { local: "🛺", road: "🚌", train: "🚆", flight: "✈︎" };

function legHtml(leg: Leg, final?: boolean): string {
  const what = final ? `Back to ${esc(leg.to)} for your flight home` : `${esc(leg.from)} → ${esc(leg.to)}`;
  const km = leg.mode === "flight" ? leg.km : leg.routeKm;
  const dist = km < 2 ? "nearby" : `≈ ${km.toLocaleString("en-US")} km`;
  return `<li class="leg"><span class="leg__icon" aria-hidden="true">${leg.boat ? "⛴" : MODE_ICON[leg.mode]}</span>
    <span>${what} · ${MODE_LABEL[leg.mode]}${leg.boat ? " + boat" : ""} · ${dist} · about ${hrs(leg.hours)} ${EST}</span></li>`;
}

/** Where the facts come from (venues without their own /explore page). */
function sourcesLine(p: ExplorePlace): string {
  return `<p class="src">Sources: ${p.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(" · ")}</p>`;
}
const pageLink = (p: ExplorePlace, page?: boolean) =>
  page ? `<p><a href="/explore/${esc(p.id)}">Full page with photos and sources →</a></p>` : sourcesLine(p);

/** Video thumbnails that play in the shared player (VideoDialog). */
function videoTiles(list: { id: string; title: string; channel?: string }[]): string {
  if (!list.length) return "";
  return `<div class="vids">${list
    .map(
      (v) => `<button type="button" class="vid" data-video-id="${esc(v.id)}" data-video-title="${esc(v.title)}">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" />
        <span class="vid__play" aria-hidden="true">▶</span>
        <span class="vid__text"><strong>${esc(v.title)}</strong>${v.channel ? `<span>${esc(v.channel)}</span>` : ""}</span>
      </button>`,
    )
    .join("")}</div>`;
}
const videosOf = (p?: ExplorePlace) => (p ? p.media.flatMap((m) => (m.type === "video" ? [{ id: m.id, title: m.title, channel: m.channel }] : [])) : []);

function hoursLines(p?: ExplorePlace, q?: string): string {
  if (p?.hours) return `<ul>${p.hours.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>${p.hours.note ? `<p class="src">${esc(p.hours.note)}</p>` : ""}${srcLink(p.hours.source)}`;
  // Filled from Google Maps in the browser (scripts/plan/gplaces.ts); the link stays if that isn't available
  return q ? `<span data-g-hours="${esc(q)}">Hours change with the season and holidays. ${live(q, "See today's opening hours")}</span>` : NA;
}

function stopFacts(stop: PoolStop, country: string): string {
  const p = stop.explore;
  const q = p?.mapQuery ?? `${stop.name}, ${stop.custom ? stop.base + ", " : ""}${country}`;
  const rows: string[] = [`<dt>About</dt><dd>${stop.summary ? esc(stop.summary) : esc(`${stop.name}, in ${stop.area}.`)}</dd>`, `<dt>Opening hours</dt><dd>${hoursLines(p, q)}</dd>`];
  // each label + value in its own group so they can sit side by side
  rows.push(
    p?.type === "attraction" && p.tickets
      ? `<dt>Entrance fees</dt><dd><ul>${p.tickets.items.map((t) => `<li>${esc(t.label)}: <strong>${esc(t.price)}</strong></li>`).join("")}</ul>${p.tickets.note ? `<p class="src">${esc(p.tickets.note)}</p>` : ""}${srcLink(p.tickets.source)}</dd>`
      : `<dt>Entrance fees</dt><dd>${stop.fee ? `${esc(stop.fee.label)}: <strong>${esc(stop.fee.price)}</strong> ${OFFICIAL}` : `Your daily budget includes an allowance for tickets ${EST}. ${live(`${stop.name} tickets, ${country}`, "Check today's ticket prices")}`}</dd>`,
  );
  const where = p?.contact?.address ? esc(p.contact.address) : esc(`${stop.area}, ${country}`);
  rows.push(`<dt>Location</dt><dd>${where} · <a href="${mapsLink(q)}" target="_blank" rel="noopener">Open in Google Maps</a></dd>`);
  const phone = p?.contact?.phone?.join(", ");
  const web = p?.contact?.website;
  rows.push(`<dt>Contact</dt><dd>${phone || web ? [phone ? esc(phone) : "", web ? `<a href="${esc(web)}" target="_blank" rel="noopener">Website</a>` : ""].filter(Boolean).join(" · ") : `<span data-g-contact="${esc(q)}">${live(q, "Phone, website and reviews")}</span>`}</dd>`);
  const more = p && stop.page ? `<p><a href="/explore/${esc(p.id)}">Full page with photos and sources →</a></p>` : p ? sourcesLine(p) : "";
  return `<details open><summary>Hours, fees &amp; location</summary><dl class="facts facts--row">${rows.map((r) => `<div>${r}</div>`).join("")}</dl>${more}</details>`;
}

/** The clock time + whether it fits the published hours. */
function timeLine(it: Visit): string {
  const when = it.evening ? `Evening · ≈ ${clock(it.start)}` : `≈ ${clock(it.start)}–${clock(it.end)}`;
  let check = "";
  if (it.note) check = `<span class="check check--warn">⚠ ${esc(it.note)}</span>`;
  else if (it.window) check = `<span class="check check--ok">✓ Within opening hours (${clock(it.window.open)}–${clock(it.window.close)})</span>`;
  else check = `<span class="check">Opening hours unverified: check before you go</span>`;
  const closed = closedText(it.stop);
  return `<p class="stop__time"><span class="stop__clock">${when}</span> ${EST} · about ${hrs(it.hours)}</p><p class="stop__checks">${check}${closed && !it.note ? `<span class="check">${esc(closed)}</span>` : ""}</p>`;
}

function stopHtml(it: Visit, num: number, pool: TripPool, dayN: number): string {
  const { stop } = it;
  const kicker = stop.custom ? `Your own place · ${stop.base}` : [stop.kind === "gem" ? "Hidden gem" : "Famous sight", stop.area].join(" · ");
  const fee = stop.custom ? "" : stop.fee ? `<p class="stop__fee">${esc(stop.fee.label)}: <strong>${esc(stop.fee.price)}</strong> ${OFFICIAL}</p>` : `<p class="stop__fee">Entrance fee: in your daily budget ${EST} · ${live(`${stop.name} tickets, ${pool.name}`, "today's price")}</p>`;
  return `<li class="stop" data-stop="${esc(stop.id)}">
    <div class="stop__media">
      <div class="stop__pic">
        ${photo(stop, "stop__photo")}
        <span class="stop__num" aria-hidden="true">${num}</span>
      </div>
      ${stop.custom ? "" : videoTiles(videosOf(stop.explore).length ? videosOf(stop.explore) : stop.video ? [{ ...stop.video, channel: "" }] : [])}
    </div>
    <div class="stop__body">
      <p class="stop__kicker">${esc(kicker)}</p>
      <h4 class="stop__name">${esc(stop.name)}</h4>
      ${timeLine(it)}
      ${fee}
      ${stop.custom ? `<p class="stop__fee">Added by you. Times and distances assume it is in ${esc(stop.base)}. ${live(`${stop.name}, ${stop.base}, ${pool.name}`, "Hours, prices and directions")}</p>` : ""}
      <div class="stop__tools">
        <button type="button" class="change" data-change="stop" data-id="${esc(stop.id)}" data-day="${dayN}">⇄ Change this place</button>
        <button type="button" class="mini" data-remove="${esc(stop.id)}" aria-label="Remove ${esc(stop.name)}">Remove</button>
      </div>
      ${stop.custom ? "" : stopFacts(stop, pool.name)}
    </div>
  </li>`;
}

/* ----- Restaurants, cafés, hotels ----- */
function gallery(p: ExplorePlace): string {
  const list = p.media.filter((m) => m.type === "photo").slice(0, 4);
  return list.length ? `<div class="gallery">${list.map((m) => (m.type === "photo" ? `<img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy" />` : "")).join("")}</div>` : "";
}

function eatFacts(p: ExplorePlace, page?: boolean): string {
  if (p.type !== "restaurant" && p.type !== "cafe") return "";
  const menu = p.menu
    ? p.menu.sections
        .map((s) => `<section class="menu__sec"><p class="menu__title">${esc(s.title)}</p><ul class="menu">${s.items.map((i) => `<li><span>${esc(i.name)}${i.detail ? ` <span class="src">${esc(i.detail)}</span>` : ""}</span><strong>${esc(i.price)}</strong></li>`).join("")}</ul></section>`)
        .join("") + `<div class="menu__foot">${p.menu.note ? `<p class="src">${esc(p.menu.note)}</p>` : ""}${srcLink(p.menu.source)}</div>`
    : NA;
  const where = p.contact?.address ? esc(p.contact.address) : esc(p.city);
  return `${videoTiles(videosOf(p))}<dl class="facts">
    <dt>Cuisine</dt><dd>${esc(p.cuisine)}</dd>
    <dt>Price range</dt><dd>${p.priceRange ? esc(p.priceRange) : p.menu ? "See the menu prices below" : live(p.mapQuery, "Prices and reviews")}</dd>
    <dt>Opening hours</dt><dd>${hoursLines(p, p.mapQuery)}</dd>
    <dt>Reservations</dt><dd>${p.reservations ? esc(p.reservations) : p.contact?.phone?.length ? `Call ${esc(p.contact.phone.join(", "))}` : live(p.mapQuery, "Phone and booking")}</dd>
    <dt>Location</dt><dd>${where} · <a href="${mapsLink(p.mapQuery)}" target="_blank" rel="noopener">Open in Google Maps</a></dd>
  </dl>
  <details open class="menuwrap"><summary>Menu &amp; prices</summary>${p.menu ? `<div class="menu__cols">${menu}</div>` : `<p>${live(p.mapQuery, "Menu photos and prices")}</p>`}</details>
  ${gallery(p)}${pageLink(p, page)}`;
}

function stayFacts(p: ExplorePlace, page?: boolean): string {
  if (p.type !== "hotel") return "";
  const rooms = p.rooms
    ? `<ul class="rooms">${p.rooms.names.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>${p.rooms.note ? `<p class="src">${esc(p.rooms.note)}</p>` : ""}${srcLink(p.rooms.source)}`
    : `<p><a href="${esc(p.bookingUrl ?? roomsLink(p.name))}" target="_blank" rel="noopener">See all rooms ↗</a></p>`;
  const where = p.contact?.address ? esc(p.contact.address) : esc(p.city);
  return `${videoTiles(videosOf(p))}<details open class="menuwrap"><summary>All room types</summary>${rooms}</details>
  <dl class="facts">
    <dt>Availability &amp; prices</dt><dd>Rooms and nightly rates change every day, so we don't store them. <a href="${esc(p.bookingUrl ?? roomsLink(p.name))}" target="_blank" rel="noopener">Check live availability and rates${p.bookingUrl ? " on the official site" : ""} ↗</a></dd>
    <dt>Check-in / out</dt><dd>${p.checkIn || p.checkOut ? `${esc(p.checkIn ?? "—")} / ${esc(p.checkOut ?? "—")}` : live(p.mapQuery, "Check-in times and contact")}</dd>
    <dt>Facilities</dt><dd>${p.amenities?.length ? esc(p.amenities.join(", ")) : live(p.mapQuery, "Facilities, photos and reviews")}</dd>
    <dt>Location</dt><dd>${where} · <a href="${mapsLink(p.mapQuery)}" target="_blank" rel="noopener">Open in Google Maps</a></dd>
  </dl>${gallery(p)}${pageLink(p, page)}`;
}

/** What we can say about a food or stay tip without a checked venue: estimates + live links. */
function tipFacts(kind: "eat" | "stay", where: string, h: DayHints): string {
  if (kind === "eat")
    return `<dl class="facts">
      <dt>Typical price</dt><dd>About <strong>${money(h.meal)}</strong> a person for a meal ${EST}</dd>
      <dt>Opening hours</dt><dd><span data-g-hours="${esc(where)}">${live(where, "Today's hours")}</span></dd>
      <dt>Menu &amp; reviews</dt><dd>${live(where, "Menu photos and reviews")}</dd>
    </dl>`;
  return `<dl class="facts">
      <dt>Typical price</dt><dd>About <strong>${money(h.night)}</strong> a night${h.people > 1 ? ` for ${h.people}` : ""} ${EST}</dd>
      <dt>Rooms</dt><dd><a href="${esc(roomsLink(where, h.date))}" target="_blank" rel="noopener">See available rooms and prices${h.date ? " for this night" : ""} ↗</a></dd>
    </dl>`;
}

function spotHtml(pick: SpotPick, dayN: number, country: string, h: DayHints): string {
  const { spot } = pick;
  const img = spot.image ? `<img class="extra__photo" src="${esc(spot.image.src)}" alt="${esc(spot.image.alt)}" loading="lazy" />` : "";
  const label = spot.kind === "eat" ? `${pick.slot}${spot.explore ? " · checked" : spot.own ? " · your choice" : ""}` : spot.explore ? "Stay · checked hotel" : spot.own ? "Stay · your choice" : "Area to stay";
  const facts = spot.explore
    ? spot.kind === "eat"
      ? eatFacts(spot.explore, spot.page)
      : stayFacts(spot.explore, spot.page)
    : tipFacts(spot.kind, `${spot.name}, ${spot.area}, ${country}`, h);
  const note = pick.note ? `<p class="stop__checks"><span class="check check--warn">⚠ ${esc(pick.note)}</span></p>` : "";
  return `<div class="extra${spot.explore ? " extra--full" : ""}">${img}<p class="extra__label">${esc(label)}</p><p class="extra__name">${esc(spot.name)}</p><p>${esc(spot.detail)}</p>${note}${facts}
    <button type="button" class="change change--small" data-change="${spot.kind}" data-key="${esc(pick.key)}" data-day="${dayN}">⇄ Change</button></div>`;
}

function noSpot(kind: "eat" | "stay", base: string, dayN: number, country: string, stayWords: string, h: DayHints): string {
  const q = kind === "eat" ? `restaurants in ${base}, ${country}` : `${base}, ${country}`;
  return `<div class="extra"><p class="extra__label">${kind === "eat" ? "Eat" : "Stay"}</p>
    <p class="extra__name">${kind === "eat" ? `Restaurants in ${esc(base)}` : `${esc(stayWords.charAt(0).toUpperCase() + stayWords.slice(1))} in ${esc(base)}`}</p>
    ${tipFacts(kind, q, h)}
    <button type="button" class="change change--small" data-change="${kind}" data-key="base:${esc(base)}" data-day="${dayN}">⇄ Pick one</button></div>`;
}

const fmtDate = (d?: string) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "");

export function renderPlan(option: Option, pool: TripPool, a: Answers, stayWords: string): string {
  const numbers = new Map(option.stopIds.map((id, i) => [id, i + 1]));
  const warn = option.tooLong
    ? `<p class="warn">These places need ${option.days.length} days, ${option.days.length - a.days} more than your ${a.days}-day trip. Remove or change a place, or edit your preferences to add days.</p>`
    : "";

  const days = option.days
    .map((d: Day) => {
      const items = d.items
        .map((it: Item) => {
          if (it.type === "arrive") return `<li class="note"><span class="leg__icon" aria-hidden="true">🛬</span><span>Arrive in ${esc(it.city)}, transfer and check in</span></li>`;
          if (it.type === "travel") return legHtml(it.leg, it.final);
          if (it.type === "free") return `<li class="note note--free"><span class="leg__icon" aria-hidden="true">☀︎</span><span>Free day in ${esc(it.base)}: go back to a favourite place, try the local food, or rest. <button type="button" class="link" data-change="stop" data-id="" data-day="${d.n}">Add a place</button></span></li>`;
          return stopHtml(it, numbers.get(it.stop.id) ?? 0, pool, d.n);
        })
        .join("");
      const h: DayHints = { meal: d.cost.meals / Math.max(a.people, 1) / 3, night: d.cost.stay, people: a.people, date: d.date };
      const eat = d.eat.length ? d.eat.map((p) => spotHtml(p, d.n, pool.name, h)).join("") : noSpot("eat", d.base, d.n, pool.name, stayWords, h);
      const last = d.n === option.days.length;
      const stay = last ? "" : d.stay ? spotHtml(d.stay, d.n, pool.name, h) : noSpot("stay", d.base, d.n, pool.name, stayWords, h);
      return `<article class="day" aria-labelledby="day-${d.n}">
        <header class="day__head">
          <div><p class="day__date">${d.date ? esc(fmtDate(d.date)) : `Day ${d.n} of ${option.days.length}`}</p>
          <h3 class="day__title" id="day-${d.n}">Day ${d.n} · ${esc(d.base)}</h3></div>
          <p class="day__cost">Day budget <strong>${money(d.cost.total)}</strong>${a.people > 1 ? ` for ${a.people}` : ""} ${EST}</p>
        </header>
        <ol class="items">${items}</ol>
        <div class="extras">${eat}${stay}</div>
      </article>`;
    })
    .join("");

  const n = option.days.length;
  return `${warn}
    <h3 class="days__title">Day by day <span>${n} day${n === 1 ? "" : "s"}</span></h3>
    <div class="days">${days}</div>
    <div class="add"><p><strong>Want somewhere else too?</strong> Add a place and the days, times and budget update.</p>
      <button type="button" class="button button--primary" data-change="stop" data-id="" data-day="0">+ Add a place</button></div>`;
}

/* =============================================================
   ROUTE MAP (pins + dashed line in the SVG)
   ============================================================= */
export function renderMap(option: Option, pool: TripPool, index: number): string {
  const stops = stopsOf(option, pool);
  const home = pool.arrival.xy;
  const line = [home, ...stops.map((s) => s.xy), home].map((p) => p.join(",")).join(" ");
  const spots = new Map<string, PoolSpot>();
  for (const d of option.days) for (const p of [...d.eat, ...(d.stay ? [d.stay] : [])]) if (p.spot.xy) spots.set(p.spot.name, p.spot);

  // Several places in one town share a spot: fan them out a little
  const seen = new Map<string, number>();
  const pins = stops
    .map((s, i) => {
      const key = `${Math.round(s.xy[0] / 14)}:${Math.round(s.xy[1] / 14)}`;
      const k = seen.get(key) ?? 0;
      seen.set(key, k + 1);
      const r = k ? 14 + k * 2 : 0;
      const x = s.xy[0] + Math.cos(k * 1.9) * r;
      const y = s.xy[1] + Math.sin(k * 1.9) * r;
      return `<g class="pin" data-pin="${esc(s.id)}"><title>${esc(`${i + 1}. ${s.name}`)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${i + 1}</text></g>`;
    })
    .join("");
  const spotPins = [...spots.values()]
    .map((s) => `<rect class="pin-spot" x="${s.xy![0] - 5}" y="${s.xy![1] - 5}" width="10" height="10" rx="2"><title>${esc(s.name)}</title></rect>`)
    .join("");
  return `<g class="route route--${index}"><polyline class="route-line" points="${line}"/>
    ${spotPins}
    <circle class="pin-home" cx="${home[0]}" cy="${home[1]}" r="7"><title>${esc(pool.arrival.name)} (arrival)</title></circle>
    <text class="pin-label" x="${home[0] + 11}" y="${home[1] + 4}">${esc(pool.arrival.name)}</text>
    ${pins}</g>`;
}

/* =============================================================
   BUDGET TABLE
   ============================================================= */
export function renderBudget(option: Option, people: number): string {
  const rows = option.days
    .map(
      (d) =>
        `<tr><td>Day ${d.n} · ${esc(d.base)}</td><td>${money(d.cost.stay)}</td><td>${money(d.cost.meals)}</td><td>${money(d.cost.fees)}</td><td>${money(d.cost.transport)}</td><td>${money(d.cost.other)}</td><td><strong>${money(d.cost.total)}</strong></td></tr>`,
    )
    .join("");
  const sum = (k: "stay" | "meals" | "fees" | "transport" | "other" | "total") => money(option.days.reduce((s, d) => s + d.cost[k], 0));
  const local = option.days.flatMap((d) => d.cost.localFees);
  const unverified = [...new Set(option.days.flatMap((d) => d.cost.unverified))];
  const extra = [
    local.length ? `<p class="budget__extra"><strong>Plus official fees in local currency</strong> (per person, not converted, not in the total): ${local.map((f) => `${esc(f.name)} ${esc(f.price)}`).join(" · ")}</p>` : "",
    unverified.length ? `<p class="budget__extra"><strong>Entrance fees not included</strong> because we could not verify them: ${unverified.map(esc).join(", ")}.</p>` : "",
  ].join("");
  return `<p class="budget__extra">For ${people} ${people === 1 ? "person" : "people"}, in US dollars. Updates whenever you change a place. Entrance fees use the official standard adult price for everyone; other columns are estimates.</p>
    <div class="table-wrap"><table>
      <thead><tr><th scope="col">Day</th><th scope="col">Accommodation (est.)</th><th scope="col">Meals &amp; drinks (est.)</th><th scope="col">Entrance fees (official)</th><th scope="col">Transport (est.)</th><th scope="col">Other (est.)</th><th scope="col">Total</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td>Whole trip</td><td>${sum("stay")}</td><td>${sum("meals")}</td><td>${sum("fees")}</td><td>${sum("transport")}</td><td>${sum("other")}</td><td>${sum("total")}</td></tr></tfoot>
    </table></div>${extra}`;
}

/* =============================================================
   "CHANGE THIS PLACE" CHOOSER
   ============================================================= */
export interface ChooserState {
  kind: "stop" | "eat" | "stay";
  /** Stop being replaced (null = adding a place). */
  stop: PoolStop | null;
  /** Spot being replaced (eat / stay). */
  spot: PoolSpot | null;
  base: string;
  dayN: number;
}

const SUGGESTIONS: Record<ChooserState["kind"], string[]> = {
  stop: ["Quieter", "Cheaper", "Closer", "Nature", "Beach", "History", "Famous"],
  eat: ["Cheaper", "Local food", "Café", "Market", "Seafood"],
  stay: ["Cheaper", "Quiet", "Central", "By the beach"],
};

export function chooserHead(st: ChooserState): string {
  const what = st.kind === "stop" ? "place" : st.kind === "eat" ? "place to eat" : "place to stay";
  const title = st.stop || st.spot ? `Change this ${what}` : `Add a ${what}`;
  const sub = st.dayN ? `Day ${st.dayN} · ${st.base}` : "Anywhere on your trip";
  const current = st.stop ?? st.spot;
  const currentCard = current
    ? `<div class="ch-current">
        ${st.stop ? photo(st.stop, "ch-current__photo") : st.spot?.image ? `<img class="ch-current__photo" src="${esc(st.spot.image.src)}" alt="" />` : ""}
        <div><p class="ch-kicker">Now in your plan</p><p class="ch-current__name">${esc(current.name)}</p></div>
        <button type="button" class="button button--ghost" data-keep>Keep this place</button>
      </div>`
    : "";
  return `<p class="ch-kicker">${esc(sub)}</p><h2 class="ch-title" id="chooser-title">${title}</h2>${currentCard}
    <form class="ch-search" data-ch-search role="search">
      <label class="visually-hidden" for="ch-q">Search or describe what you want</label>
      <input id="ch-q" name="q" type="search" autocomplete="off" placeholder='Search, or describe it: "a quieter beach", "cheaper food"…' />
      <button type="submit" class="button button--primary">Find</button>
    </form>
    <div class="ch-sugg" aria-label="Quick ideas">${SUGGESTIONS[st.kind].map((s) => `<button type="button" class="ch-chip" data-sugg="${esc(s)}">${esc(s)}</button>`).join("")}</div>`;
}

export function chooserStops(list: Ranked<PoolStop>[], st: ChooserState, query: string): string {
  const cards = list.slice(0, 12).map(({ item: s, reasons, km }) => {
    const hours = s.explore?.hours?.lines[0];
    const q = s.explore?.mapQuery ?? `${s.name}, ${s.area}`;
    const fee = s.fee ? `${esc(s.fee.price)} ${OFFICIAL}` : live(`${s.name} tickets`, "Today's price");
    return `<li class="alt">
      ${photo(s, "alt__photo")}
      <div class="alt__body">
        <p class="ch-kicker">${s.kind === "gem" ? "Hidden gem" : "Famous sight"} · ${esc(s.base)}${km !== undefined && st.stop ? ` · ≈ ${km} km from ${esc(st.stop.name)}` : ""}</p>
        <h3 class="alt__name">${esc(s.name)}</h3>
        ${reasons.length ? `<ul class="alt__why">${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        <p class="alt__summary">${s.summary ? esc(s.summary) : esc(`${s.name}, in ${s.area}.`)}</p>
        <dl class="alt__facts"><dt>Hours</dt><dd>${hours ? esc(hours) : live(q, "Today's hours")}</dd><dt>Entry</dt><dd>${fee}</dd><dt>Visit</dt><dd>about ${hrs(s.hours)}</dd></dl>
        ${s.video ? `<button type="button" class="mini" data-video-id="${esc(s.video.id)}" data-video-title="${esc(s.video.title)}">▶ Watch video</button>` : ""}
      </div>
      <button type="button" class="button button--primary alt__pick" data-pick="${esc(s.id)}">${st.stop ? "Swap in" : "Add"}</button>
    </li>`;
  });
  return resultsWrap(cards, query, st);
}

export function chooserSpots(list: Ranked<PoolSpot>[], st: ChooserState, query: string): string {
  const cards = list.slice(0, 12).map(({ item: s, reasons }, i) => {
    const p = s.explore;
    const hours = p?.hours?.lines[0];
    const q = p?.mapQuery ?? `${s.name}, ${s.area}`;
    const rooms = p?.type === "hotel" && p.bookingUrl ? p.bookingUrl : roomsLink(p?.name ?? `${s.name}, ${s.area}`);
    const price =
      s.kind === "stay"
        ? `<a href="${esc(rooms)}" target="_blank" rel="noopener">Live rooms and rates ↗</a>`
        : p && (p.type === "restaurant" || p.type === "cafe") && (p.priceRange || p.price)
          ? esc(p.priceRange ?? p.price)
          : live(q, "Menu and prices");
    return `<li class="alt">
      ${s.image ? `<img class="alt__photo" src="${esc(s.image.src)}" alt="${esc(s.image.alt)}" loading="lazy" />` : `<span class="alt__photo noimg" aria-hidden="true">${esc(s.name.charAt(0))}</span>`}
      <div class="alt__body">
        <p class="ch-kicker">${esc(s.area)}${p ? " · checked details" : ""}</p>
        <h3 class="alt__name">${esc(s.name)}</h3>
        ${reasons.length ? `<ul class="alt__why">${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        <p class="alt__summary">${esc(s.detail)}</p>
        <dl class="alt__facts"><dt>Hours</dt><dd>${hours ? esc(hours) : s.kind === "stay" ? "Check-in times vary by hotel" : live(q, "Today's hours")}</dd><dt>${s.kind === "stay" ? "Price / night" : "Prices"}</dt><dd>${price}</dd></dl>
      </div>
      <button type="button" class="button button--primary alt__pick" data-pick-spot="${i}">${st.spot ? "Swap in" : "Choose"}</button>
    </li>`;
  });
  return resultsWrap(cards, query, st);
}

function resultsWrap(cards: string[], query: string, st: ChooserState): string {
  const label = st.kind === "stop" ? "place" : st.kind === "eat" ? "restaurant or café" : "hotel or area";
  return `<p class="ch-count" aria-live="polite">${cards.length ? `${cards.length} suggestion${cards.length === 1 ? "" : "s"}${query ? ` for “${esc(query)}”` : ", best matches first"}` : "No other places in our guide yet."}</p>
    <ul class="alts">${cards.join("")}</ul>
    <form class="ch-own" data-ch-own>
      <p class="ch-own__title">Not here? Add your own ${label}</p>
      <div class="ch-own__row"><label class="visually-hidden" for="ch-own">Name of your own ${label}</label>
      <input id="ch-own" name="own" type="text" required maxlength="80" placeholder="e.g. a place a friend recommended" />
      <button type="submit" class="button button--ghost">Use my own</button></div>
      <p class="src">We'll keep it in your plan with a map link. We can't check its hours or prices, so they'll show as unavailable.</p>
    </form>`;
}

/* =============================================================
   YOUR SAVED TRIPS (kept in this browser)
   ============================================================= */
export interface SavedTrip {
  id: string;
  slug: string;
  country: string;
  name: string;
  savedAt: string;
  days: number;
  total: number;
  people: number;
  image: string;
  answers: Answers;
  plan: OptionPlan;
}

export function renderSaved(list: SavedTrip[], slug: string, openId?: string): string {
  return list
    .map((t) => {
      const here = t.slug === slug;
      const when = new Date(t.savedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const open = here
        ? `<button type="button" class="sv__btn sv__btn--open" data-open-saved="${esc(t.id)}">${openId === t.id ? "Open now" : "Open"}</button>`
        : `<a class="sv__btn sv__btn--open" href="/plan/${esc(t.slug)}?saved=${encodeURIComponent(t.id)}">Open</a>`;
      return `<li class="sv${openId === t.id ? " is-open" : ""}">
        ${t.image ? `<img class="sv__photo" src="${esc(t.image)}" alt="" />` : ""}
        <div class="sv__text"><p class="sv__name">${esc(t.name)}</p>
        <p class="sv__meta">${esc(t.country)} · ${t.days} days · ${money(t.total)} est.${t.people > 1 ? ` for ${t.people}` : ""} · saved ${esc(when)}</p></div>
        ${open}
        <button type="button" class="sv__btn" data-delete-saved="${esc(t.id)}" aria-label="Delete ${esc(t.name)}">Delete</button>
      </li>`;
    })
    .join("");
}
