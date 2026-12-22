/* =============================================================
   WORLD MAP GEOMETRY (runs at build time, not in the browser)
   Turns the world-atlas data into SVG path strings, one per
   country, so the page ships a plain <svg> with no map library.
   ============================================================= */
import { geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry, Polygon } from "geojson";
import world from "world-atlas/countries-110m.json";

/** One country shape ready to draw. */
export interface CountryShape {
  id: string;
  name: string;
  /** SVG path data. */
  d: string;
  /** Area the map zooms to when the country is clicked: [x, y, width, height]. */
  box: [number, number, number, number];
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
  return features.map((f) => ({
    id: String(f.id),
    name: f.properties.name,
    d: toPath(f) ?? "",
    box: focusBox(f),
  }));
}

/* ---------- 4. Focus box for the zoom on click ----------
   For countries made of several pieces (e.g. France + French Guiana),
   zoom to the biggest piece plus any pieces close to it,
   so far-away islands don't shrink the whole view. */
type Bounds = [[number, number], [number, number]];

function focusBox(f: Feature<Geometry, { name: string }>): [number, number, number, number] {
  let parts: Bounds[];

  if (f.geometry.type === "MultiPolygon") {
    parts = f.geometry.coordinates.map((coords) =>
      toPath.bounds({ type: "Polygon", coordinates: coords } as Polygon),
    );
  } else {
    parts = [toPath.bounds(f)];
  }

  // Biggest piece by area
  const area = ([[x0, y0], [x1, y1]]: Bounds) => (x1 - x0) * (y1 - y0);
  const main = parts.reduce((a, b) => (area(b) > area(a) ? b : a));

  // Grow the main box by half its size, keep pieces that touch it
  const [[mx0, my0], [mx1, my1]] = main;
  const pad = Math.max(mx1 - mx0, my1 - my0) * 0.5;
  const near = parts.filter(
    ([[x0, y0], [x1, y1]]) => x1 >= mx0 - pad && x0 <= mx1 + pad && y1 >= my0 - pad && y0 <= my1 + pad,
  );

  // Combine into one box
  const x0 = Math.min(...near.map((b) => b[0][0]));
  const y0 = Math.min(...near.map((b) => b[0][1]));
  const x1 = Math.max(...near.map((b) => b[1][0]));
  const y1 = Math.max(...near.map((b) => b[1][1]));
  const r = (n: number) => Math.round(n * 10) / 10;
  return [r(x0), r(y0), r(x1 - x0), r(y1 - y0)];
}

/** Convert [longitude, latitude] to [x, y] on the map. */
export function projectPoint(lonLat: [number, number]): [number, number] {
  const point = projection(lonLat) ?? [0, 0];
  return [Math.round(point[0] * 10) / 10, Math.round(point[1] * 10) / 10];
}
