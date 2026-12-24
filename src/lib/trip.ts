/* =============================================================
   TRIP PLANNER POOL (runs at build time, not in the browser)
   For one country, gathers everything the planner may suggest
   into one JSON object for the page:
   - stops:   places to visit (trips.ts + photos/summaries from
              allPlaces.ts + checked details from explore.ts)
   - eat/stay: checked restaurants, cafés and hotels (explore.ts,
              plus planner-only venues in tripVenues.ts) and real
              food spots / areas to stay (guides.ts)
   - map:     the country outline and every stop as x/y, so the
              browser draws the route with no map library
   Nothing here invents facts: a missing detail stays missing and
   the page shows "Information unavailable".
   ============================================================= */
import { geoArea, geoMercator, geoPath } from "d3-geo";
import { feature, neighbors } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry, MultiPolygon, Polygon } from "geojson";
import world50m from "world-atlas/countries-50m.json";
import { countriesById } from "@/data/countries";
import { guidesById } from "@/data/guides";
import { allPlaces } from "@/data/allPlaces";
import { coverOf, explorePlaces, explorePlacesById, firstVideo, type ExplorePlace } from "@/data/explore";
import { stayFit, tripVenues } from "@/data/tripVenues";
import { exploreAt, type Budget, type Interest, type TripCountryData } from "@/data/trips";
import { alreadyShown, placeKey } from "@/lib/samePlace";

/* ---------- Shapes sent to the browser ---------- */
export interface Fee {
  label: string;
  /** As published, e.g. "US$37", "€36.70", "Free". */
  price: string;
  /** Amount in US dollars, only when the price is published in US$ (or free). */
  usd?: number;
}

export interface PoolStop {
  id: string;
  name: string;
  /** Region / province shown under the name. */
  area: string;
  base: string;
  /** Area names that match food / stay tips. */
  spots: string[];
  at: [number, number];
  xy: [number, number];
  kind: "icon" | "gem";
  setting: "city" | "region";
  interests: Interest[];
  hours: number;
  boat: boolean;
  feeGroup?: string;
  summary: string;
  image: string;
  imageAlt: string;
  video?: { id: string; title: string };
  /** Checked details (hours, tickets, contact) from explore.ts. */
  explore?: ExplorePlace;
  /** Has its own /explore/<id> page (planner-only venues don't). */
  page?: boolean;
  /** Planned for the evening (our choice, not opening hours). */
  evening?: boolean;
  /** Standard adult entry from the official ticket list (explore.ts). */
  fee?: Fee;
  /** When it can be visited (from explore.ts periods or trips.ts). Missing = unknown. */
  open?: { days: number[]; open: string; close: string }[];
  /** True when the place itself is ours to suggest; false for a traveller's own entry. */
  custom?: boolean;
}

export interface PoolSpot {
  kind: "eat" | "stay";
  name: string;
  area: string;
  detail: string;
  explore?: ExplorePlace;
  /** Has its own /explore/<id> page. */
  page?: boolean;
  /** Checked hotels: which stay types and budgets it suits (tripVenues.ts). */
  fit?: { types: string[]; tiers: Budget[] };
  image?: { src: string; alt: string };
  xy?: [number, number];
  /** Entered by the traveller ("Use my own"): no checked details. */
  own?: boolean;
}

export interface TripPool {
  countryId: string;
  name: string;
  slug: string;
  arrival: { name: string; at: [number, number]; xy: [number, number]; spots: string[] };
  speed: number;
  ground: "road" | "train";
  flyOver: number;
  costs: { level: number } & Record<Budget, { stay: number; food: number; local: number; other: number }>;
  stops: PoolStop[];
  eat: PoolSpot[];
  stay: PoolSpot[];
  map: { width: number; height: number; land: string; neighbours: string };
}

/* ---------- Helpers ---------- */
const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Checked places: the site's explore.ts + the planner-only venues. */
const checked = [...explorePlaces, ...tripVenues];
const exploreById = new Map(checked.map((p) => [p.id, p]));
/** Photo for a place, if it has any photo or video (some venues have neither). */
const coverMaybe = (p: ExplorePlace) => (p.media.length ? coverOf(p) : undefined);

/** First ticket line from the official list (the standard adult entry is listed first). */
function feeOf(place?: ExplorePlace): Fee | undefined {
  if (!place || place.type !== "attraction" || !place.tickets?.items.length) return undefined;
  const item = place.tickets.items[0];
  const usd = /^free$/i.test(item.price)
    ? 0
    : /^US\$\s?([\d,.]+)/.exec(item.price)
      ? Number(/^US\$\s?([\d,.]+)/.exec(item.price)![1].replace(/,/g, ""))
      : undefined;
  return { label: item.label, price: item.price, usd };
}

/** Visiting hours: planner window (trips.ts) first, else the published periods (explore.ts). */
function openOf(s: TripCountryData["stops"][number], place?: ExplorePlace) {
  const all = [0, 1, 2, 3, 4, 5, 6];
  const days = all.filter((d) => !s.closedDays?.includes(d));
  if (s.window) return [{ days, open: s.window.open, close: s.window.close }];
  const periods = place?.hours?.periods;
  if (periods?.length) return periods.map((p) => ({ ...p, days: p.days.filter((d) => days.includes(d)) }));
  if (s.closedDays?.length) return [{ days, open: "00:00", close: "24:00" }];
  return undefined;
}

/* ---------- Country map (1:50m, Mercator, fitted to the stops) ---------- */
const topo = world50m as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const geoms = topo.objects.countries.geometries;
const features50 = feature(topo, topo.objects.countries).features as Feature<Geometry, { name: string }>[];
const neighbourIdx = neighbors(geoms as never);

/** The biggest piece of land, so far-off islands (e.g. Alaska) don't shrink the map. */
function mainland(f: Feature<Geometry>): Feature<Polygon> {
  if (f.geometry.type !== "MultiPolygon") return f as Feature<Polygon>;
  const polys = (f.geometry as MultiPolygon).coordinates.map(
    (c) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c } }) as Feature<Polygon>,
  );
  return polys.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
}

function countryMap(id: string, points: [number, number][]) {
  const W = 640;
  const PAD = 28;
  const index = features50.findIndex((f) => String(f.id) === id);
  const country = features50[index];
  const fitTo = {
    type: "FeatureCollection",
    features: [
      mainland(country),
      { type: "Feature", properties: {}, geometry: { type: "MultiPoint", coordinates: points } },
    ],
  } as never;

  // Height follows the country's shape (tall for Vietnam, wide for Cambodia), within limits
  const probe = geoMercator().fitWidth(W - PAD * 2, fitTo);
  const [[, y0], [, y1]] = geoPath(probe).bounds(fitTo);
  const H = Math.round(Math.min(720, Math.max(340, y1 - y0 + PAD * 2)));
  const projection = geoMercator().fitExtent(
    [
      [PAD, PAD],
      [W - PAD, H - PAD],
    ],
    fitTo,
  );
  const path = geoPath(projection).digits(1);
  const neighbourShapes = (neighbourIdx[index] ?? []).map((i) => path(features50[i]) ?? "").join("");
  const xy = (p: [number, number]): [number, number] => {
    const [x, y] = projection(p) ?? [0, 0];
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  };
  return { width: W, height: H, land: path(country) ?? "", neighbours: neighbourShapes, xy };
}

/* =============================================================
   BUILD ONE COUNTRY
   ============================================================= */
export function buildTripPool(trip: TripCountryData): TripPool {
  const country = countriesById.get(trip.countryId);
  if (!country) throw new Error(`trips.ts: unknown country ${trip.countryId}`);
  const guide = guidesById.get(trip.countryId);

  /* ----- Stops: merge planner data with the site's existing content ----- */
  const rawStops = trip.stops.map((s) => {
    const shared = allPlaces.find((p) => p.countryId === trip.countryId && p.name === s.name);
    const mapPlace = country.places.find((p) => p.name === s.name);
    const explore = s.exploreId ? exploreById.get(s.exploreId) : undefined;
    if (s.exploreId && !explore) throw new Error(`trips.ts: unknown exploreId ${s.exploreId}`);
    const at = s.at ?? mapPlace?.at;
    if (!at) throw new Error(`trips.ts: no position for ${s.name}`);
    const cover = explore ? coverMaybe(explore) : undefined;
    const vid = explore ? firstVideo(explore) : undefined;
    return {
      s,
      at,
      shared,
      explore,
      image: shared?.image ?? cover?.src ?? country.image,
      imageAlt: shared?.imageAlt ?? cover?.alt ?? s.name,
      summary: shared?.summary || explore?.summary || "",
      area: shared?.area ?? explore?.province ?? explore?.city ?? s.base,
      video: shared?.video
        ? { id: shared.video, title: s.name }
        : vid
          ? { id: vid.id, title: vid.title }
          : undefined,
    };
  });

  /* ----- Checked eateries + hotels in this country (explore.ts) ----- */
  const exploreSpots = checked.filter((p) => p.countryId === trip.countryId && p.type !== "attraction");

  const map = countryMap(trip.countryId, [
    trip.arrival.at,
    ...rawStops.map((r) => r.at),
    ...exploreSpots.map((p) => exploreAt[p.id]).filter(Boolean),
  ]);

  const stops: PoolStop[] = rawStops.map(({ s, at, explore, ...r }) => ({
    id: slugify(s.name),
    name: s.name,
    area: r.area,
    base: s.base,
    spots: [s.base, s.name, r.area, ...(s.spots ?? [])],
    at,
    xy: map.xy(at),
    kind: s.kind ?? r.shared?.kind ?? "icon",
    setting: s.setting,
    interests: s.interests,
    hours: s.hours,
    boat: Boolean(s.boat),
    feeGroup: s.feeGroup,
    summary: r.summary,
    image: r.image,
    imageAlt: r.imageAlt,
    video: r.video,
    explore,
    page: explore ? explorePlacesById.has(explore.id) : undefined,
    evening: s.evening,
    fee: feeOf(explore),
    open: openOf(s, explore),
  }));

  const fromExplore = (p: ExplorePlace): PoolSpot => {
    const cover = coverMaybe(p);
    const at = exploreAt[p.id];
    return {
      kind: p.type === "hotel" ? "stay" : "eat",
      name: p.name,
      area: p.city,
      detail: p.tagline,
      explore: p,
      page: explorePlacesById.has(p.id),
      fit: stayFit[p.id],
      image: cover ? { src: cover.src, alt: cover.alt } : undefined,
      xy: at ? map.xy(at) : undefined,
    };
  };

  // Checked places first; a guide tip with the same name is dropped
  const unique = (list: PoolSpot[]) => list.filter((s, i) => list.findIndex((o) => o.name === s.name) === i);
  const eat = unique([
    ...exploreSpots.filter((p) => p.type !== "hotel").map(fromExplore),
    ...(guide?.eat ?? []).map((g) => ({ kind: "eat" as const, ...g })),
  ]);
  const stay = unique([
    ...exploreSpots.filter((p) => p.type === "hotel").map(fromExplore),
    ...(guide?.stay ?? []).map((g) => ({ kind: "stay" as const, ...g })),
  ]);

  /* ----- A picture for places to stay without one of their own -----
     The photo of the place they belong to: a stop on this trip with the
     same name or area ("Grand Canyon Village" -> Grand Canyon), else any
     place in this country with a matching name ("Yosemite Valley" ->
     Yosemite). The country's general photo never counts, and with no
     match the card keeps its letter tile rather than a wrong photo.
     Only stays: a landscape would not show a dish or a restaurant. */
  // A real photo of the place: not the country's general photo, not a video thumbnail
  const realPhoto = (src?: string) => Boolean(src) && src !== country.image && !/^https?:/.test(src!);
  // "River lodges near Manaus" mentions "Manaus"
  const mentions = (text: string, town: string) => {
    const k = placeKey(town);
    return Boolean(k) && ` ${placeKey(text)} `.includes(` ${k} `);
  };
  const placePhoto = (spot: PoolSpot): PoolSpot["image"] => {
    const names = [spot.name, spot.area];
    // 1. The stay (or its area) has the sight's own name: "Lake Kawaguchi (Mount Fuji)"
    // 2. The stay is named after the sight's base town: "Yulara" -> Uluru,
    //    "River lodges near Manaus" -> the Amazon
    // 3. Same town or region, but only a sight inside the town (Ha Long Bay
    //    is a trip from Hanoi, not Hanoi; Machu Picchu is a trip from Cusco)
    const ok = (s: PoolStop) => realPhoto(s.image);
    const stop =
      stops.find((s) => ok(s) && names.some((n) => alreadyShown(n, [s.name]))) ??
      stops.find((s) => ok(s) && (alreadyShown(spot.name, [s.base]) || mentions(spot.name, s.base))) ??
      stops.find((s) => ok(s) && s.setting === "city" && names.some((n) => alreadyShown(n, [s.base, s.area])));
    if (stop) return { src: stop.image, alt: stop.imageAlt };
    const place = allPlaces.find(
      (p) => p.countryId === trip.countryId && realPhoto(p.image) && names.some((n) => alreadyShown(n, [p.name])),
    );
    return place ? { src: place.image, alt: place.imageAlt } : undefined;
  };
  for (const spot of stay) spot.image ??= placePhoto(spot);

  return {
    countryId: trip.countryId,
    name: country.name,
    slug: trip.slug,
    arrival: {
      name: trip.arrival.name,
      at: trip.arrival.at,
      xy: map.xy(trip.arrival.at),
      spots: [trip.arrival.name, ...(trip.arrival.spots ?? [])],
    },
    speed: trip.speed,
    ground: trip.ground,
    flyOver: trip.flyOver,
    costs: trip.costs,
    stops,
    eat,
    stay,
    map: { width: map.width, height: map.height, land: map.land, neighbours: map.neighbours },
  };
}
