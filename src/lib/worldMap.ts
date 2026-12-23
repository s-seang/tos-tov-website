/* =============================================================
   WORLD MAP GEOMETRY (runs at build time, not in the browser)
   Turns the world-atlas data into SVG path strings, one per
   country, so the page ships a plain <svg> with no map library.
   Also: an atlas colour per country (neighbours never share one),
   where to write each country's name, and the high-detail layer
   for countries in src/data/detail/ (provinces, rivers, towns).
   ============================================================= */
import { geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature, neighbors } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry, Polygon } from "geojson";
import world from "world-atlas/countries-110m.json";
import world10m from "world-atlas/countries-10m.json";
import type { DetailMap } from "@/types";

/** One country shape ready to draw. */
export interface CountryShape {
  id: string;
  name: string;
  /** SVG path data. */
  d: string;
  /** Area the map zooms to when the country is clicked: [x, y, width, height]. */
  box: [number, number, number, number];
  /** The biggest piece of land only (e.g. mainland USA without Alaska): [x, y, width, height]. */
  main: [number, number, number, number];
  /** Atlas colour, 0–5 (CSS class country--c0 … c5). Neighbours always differ. */
  colour: number;
  /** Where to write the name on the world map, if it fits: [x, y, font size]. */
  label?: [number, number, number];
}

/* ---------- Map size (SVG viewBox units, not pixels) ---------- */
export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 470;

/* ---------- 1. Load countries from the TopoJSON file ---------- */
const topology = world as unknown as Topology<{
  countries: GeometryCollection<{ name: string }>;
}>;

// Antarctica is dropped: it takes a lot of space and has no guide.
const features = feature(topology, topology.objects.countries).features.filter(
  (f) => f.properties?.name !== "Antarctica",
) as Feature<Geometry, { name: string }>[];

/* ---------- 2. Projection fitted to the viewBox ---------- */
const projection: GeoProjection = geoNaturalEarth1().fitExtent(
  [
    [4, 4],
    [MAP_WIDTH - 4, MAP_HEIGHT - 4],
  ],
  { type: "FeatureCollection", features },
);
// digits(1): round coordinates to 1 decimal, keeps the HTML small
const toPath = geoPath(projection).digits(1);

/* ---------- 3. Public helpers ---------- */

/** Every country as an SVG path. */
export function getCountryShapes(): CountryShape[] {
  return features.map((f) => {
    const boxes = focusBoxes(f);
    return {
      id: String(f.id),
      name: f.properties.name,
      d: toPath(f) ?? "",
      box: boxes.box,
      main: boxes.main,
      colour: colours.get(String(f.id)) ?? 0,
      label: labelFor(f.properties.name, boxes.mainShape, boxes.main),
    };
  });
}

/* ---------- Atlas colours ----------
   Greedy colouring: busiest countries first, each takes the first
   of 6 colours none of its neighbours has. */
const COLOURS = 6;
const colours = new Map<string, number>();
{
  const geoms = topology.objects.countries.geometries;
  const adj = neighbors(geoms as never);
  const order = geoms.map((_, i) => i).sort((a, b) => adj[b].length - adj[a].length);
  const pick: number[] = [];
  for (const i of order) {
    const used = new Set(adj[i].map((j) => pick[j]));
    let c = 0;
    while (used.has(c) && c < COLOURS - 1) c++;
    pick[i] = c;
    colours.set(String(geoms[i].id), c);
  }
}

/* ---------- Country name on the world map ----------
   Written in the middle of the main piece of land, as big as fits
   (up to 7 units); no label if it would be smaller than 3 units. */
function labelFor(name: string, mainShape: Geometry, [, , w, h]: Box): [number, number, number] | undefined {
  const text = shortName(name);
  const size = Math.min(7, (w * 0.85) / (text.length * 0.6), h * 0.45);
  if (size < 3) return undefined;
  const [x, y] = toPath.centroid(mainShape);
  const r = (n: number) => Math.round(n * 10) / 10;
  return [r(x), r(y), r(size)];
}

/** Shorter names so more countries get a label on the world map. */
export function shortName(name: string): string {
  const short: Record<string, string> = {
    "United States of America": "United States",
    "Dem. Rep. Congo": "DR Congo",
    "Central African Rep.": "C. African Rep.",
  };
  return short[name] ?? name;
}

/* ---------- 4. Focus box for the zoom on click ----------
   For countries made of several pieces (e.g. France + French Guiana),
   zoom to the biggest piece plus any pieces close to it,
   so far-away islands don't shrink the whole view. */
type Bounds = [[number, number], [number, number]];

type Box = [number, number, number, number];

function focusBoxes(f: Feature<Geometry, { name: string }>): { box: Box; main: Box; mainShape: Geometry } {
  let shapes: Geometry[];

  if (f.geometry.type === "MultiPolygon") {
    shapes = f.geometry.coordinates.map((coords) => ({ type: "Polygon", coordinates: coords }) as Polygon);
  } else {
    shapes = [f.geometry];
  }
  // Measure every separately drawn piece. A shape cut by the 180° line
  // (Russia's mainland, Fiji) is drawn as several pieces at both ends of
  // the map; measuring the drawn pieces keeps them apart.
  const parts: Bounds[] = [];
  const partShape: number[] = []; // which shape each piece came from
  shapes.forEach((s, i) => {
    for (const b of drawnPieces(toPath(s) ?? "")) {
      parts.push(b);
      partShape.push(i);
    }
  });
  if (!parts.length) parts.push(toPath.bounds(f)), partShape.push(0);

  // Biggest piece by area
  const area = ([[x0, y0], [x1, y1]]: Bounds) => (x1 - x0) * (y1 - y0);
  const mainIndex = parts.reduce((best, b, i) => (area(b) > area(parts[best]) ? i : best), 0);
  const main = parts[mainIndex];

  // Grow the main box by half its size, keep pieces that touch it.
  // Pieces across the 180° line (e.g. Russia's Chukotka tip, parts of Fiji)
  // are drawn on the far side of the map: skip any piece whose centre is
  // more than half the map width from the main piece, or the zoom box
  // would stretch across the whole world.
  const [[mx0, my0], [mx1, my1]] = main;
  const pad = Math.max(mx1 - mx0, my1 - my0) * 0.5;
  const mainCx = (mx0 + mx1) / 2;
  const near = parts.filter(
    ([[x0, y0], [x1, y1]]) =>
      Math.abs((x0 + x1) / 2 - mainCx) < MAP_WIDTH / 2 &&
      x1 >= mx0 - pad &&
      x0 <= mx1 + pad &&
      y1 >= my0 - pad &&
      y0 <= my1 + pad,
  );

  // Combine into one box
  const x0 = Math.min(...near.map((b) => b[0][0]));
  const y0 = Math.min(...near.map((b) => b[0][1]));
  const x1 = Math.max(...near.map((b) => b[1][0]));
  const y1 = Math.max(...near.map((b) => b[1][1]));
  const r = (n: number) => Math.round(n * 10) / 10;
  return {
    box: [r(x0), r(y0), r(x1 - x0), r(y1 - y0)],
    main: [r(mx0), r(my0), r(mx1 - mx0), r(my1 - my0)],
    mainShape: shapes[partShape[mainIndex]],
  };
}

/** Bounding box of each piece in an SVG path ("M…Z M…Z"). Geo paths only use M, L and Z. */
function drawnPieces(d: string): Bounds[] {
  return d
    .split("M")
    .filter(Boolean)
    .map((piece) => {
      const n = (piece.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i + 1 < n.length; i += 2) {
        x0 = Math.min(x0, n[i]);
        x1 = Math.max(x1, n[i]);
        y0 = Math.min(y0, n[i + 1]);
        y1 = Math.max(y1, n[i + 1]);
      }
      return [[x0, y0], [x1, y1]] as Bounds;
    })
    .filter(([[x0]]) => Number.isFinite(x0));
}

/** Convert [longitude, latitude] to [x, y] on the map. */
export function projectPoint(lonLat: [number, number]): [number, number] {
  const point = projection(lonLat) ?? [0, 0];
  return [Math.round(point[0] * 10) / 10, Math.round(point[1] * 10) / 10];
}

/* =============================================================
   5. DETAIL LAYER (one country, e.g. Cambodia)
   High-detail shapes drawn on top of the world map, shown only
   while zoomed in on that country:
   - the country + its neighbours at 1:10m (so borders line up)
   - provinces, rivers and lakes from src/data/geo/<file>.json
   - labels (provinces, towns, seas, neighbours) as map x/y; the
     browser writes them as HTML so the text stays sharp
   ============================================================= */
const detailPath = geoPath(projection).digits(2); // finer: drawn ~20× zoomed

const countries10m = (() => {
  const t = world10m as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  return feature(t, t.objects.countries).features as Feature<Geometry, { name: string }>[];
})();

interface DetailGeo {
  provinces: Feature<Geometry, { source: string; label: [number, number] }>[];
  rivers: Feature<Geometry, { name: string; rank: number }>[];
  lakes: Feature<Geometry, { name: string }>[];
}
const geoFiles = import.meta.glob<DetailGeo>("../data/geo/*.json", { eager: true, import: "default" });

export interface DetailLabel {
  text: string;
  kind: "province" | "capital" | "city" | "town" | "water" | "sea" | "country";
  xy: [number, number];
}

export interface DetailLayer {
  countryId: string;
  /** The country and its neighbours, high detail, with their atlas colour. */
  countries: { id: string; name: string; d: string; colour: number }[];
  provinces: string[];
  rivers: { d: string; big: boolean }[];
  lakes: string[];
  labels: DetailLabel[];
}

export function getDetailLayer(detail: DetailMap): DetailLayer {
  const geo = geoFiles[`../data/geo/${detail.file}.json`];
  if (!geo) throw new Error(`No src/data/geo/${detail.file}.json`);
  const ids = [detail.countryId, ...detail.neighbours];

  const countries = ids.map((id) => {
    const f = countries10m.find((c) => String(c.id) === id);
    if (!f) throw new Error(`Country ${id} not in countries-10m`);
    return { id, name: f.properties.name, d: detailPath(f) ?? "", colour: colours.get(id) ?? 0 };
  });

  const labels: DetailLabel[] = [];
  // Order = priority when labels collide: capital, cities, water, towns, provinces
  for (const town of detail.towns) labels.push({ text: town.name, kind: town.kind, xy: projectPoint(town.at) });
  for (const extra of detail.extraLabels) labels.push({ text: extra.text, kind: extra.kind, xy: projectPoint(extra.at) });
  for (const p of geo.provinces) {
    const name = detail.provinceNames[p.properties.source] ?? p.properties.source;
    if (detail.hideProvinceLabels.includes(name)) continue;
    labels.push({ text: name, kind: "province", xy: projectPoint(p.properties.label) });
  }

  return {
    countryId: detail.countryId,
    countries,
    provinces: geo.provinces.map((p) => detailPath(p) ?? ""),
    rivers: geo.rivers.map((r) => ({ d: detailPath(r) ?? "", big: r.properties.rank <= 5 })),
    lakes: geo.lakes.map((l) => detailPath(l) ?? ""),
    labels,
  };
}

/** Position for ocean names on the world map. */
export const OCEAN_LABELS: { text: string; xy: [number, number] }[] = [
  { text: "Pacific Ocean", at: [-140, 8] as [number, number] },
  { text: "Pacific Ocean", at: [165, 18] as [number, number] },
  { text: "Atlantic Ocean", at: [-38, 22] as [number, number] },
  { text: "Indian Ocean", at: [80, -22] as [number, number] },
  { text: "Arctic Ocean", at: [40, 82] as [number, number] },
].map((o) => ({ text: o.text, xy: projectPoint(o.at) }));