/* =============================================================
   WORLD MAP GEOMETRY (runs at build time, not in the browser)
   Turns the world-atlas data into SVG path strings, one per
   country, so the page ships a plain <svg> with no map library.
   ============================================================= */
import { geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry } from "geojson";
import world from "world-atlas/countries-110m.json";

/** One country shape ready to draw. */
export interface CountryShape {
  id: string;
  name: string;
  /** SVG path data. */
  d: string;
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
  }));
}

/** Convert [longitude, latitude] to [x, y] on the map. */
export function projectPoint(lonLat: [number, number]): [number, number] {
  const point = projection(lonLat) ?? [0, 0];
  return [Math.round(point[0] * 10) / 10, Math.round(point[1] * 10) / 10];
}
