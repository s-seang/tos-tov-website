// =============================================================
// EXTRACT DETAIL MAP DATA (run by hand, not part of the build)
// Pulls one country's provinces, rivers and lakes out of the big
// Natural Earth files (public domain, naturalearthdata.com) and
// writes a small GeoJSON file the site uses at build time.
//
// 1. Download these four files (≈60 MB) into one folder:
//    https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/
//      ne_10m_admin_1_states_provinces.geojson
//      ne_10m_rivers_lake_centerlines.geojson
//      ne_10m_lakes.geojson
// 2. node tools/extract-detail.mjs <folder> KHM 102 9.5 108.5 15 src/data/geo/cambodia.json
//    (country ISO-3 code, then lon/lat box for rivers + lakes)
// Province and town NAMES are not taken from the file: they are
// written by hand in src/data/detail/<country>.ts (cleaner spellings).
// =============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [dir, iso3, ...rest] = process.argv.slice(2);
const out = rest.pop();
const [minLon, minLat, maxLon, maxLat] = rest.map(Number);
const load = (n) => JSON.parse(readFileSync(`${dir}/${n}.geojson`, "utf8"));

const inBox = ([lon, lat]) => lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
const points = (g) => (JSON.stringify(g.coordinates).match(/-?\d+\.?\d*,-?\d+\.?\d*/g) ?? []).map((s) => s.split(",").map(Number));
const touchesBox = (g) => points(g).some(inBox);

// 4 decimals ≈ 11 m: plenty for a web map, keeps the file small
const round = (c) => (typeof c[0] === "number" ? [Math.round(c[0] * 1e4) / 1e4, Math.round(c[1] * 1e4) / 1e4] : c.map(round));
const slim = (f, props) => ({ type: "Feature", properties: props, geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) } });

const provinces = load("ne_10m_admin_1_states_provinces")
  .features.filter((f) => f.properties.adm0_a3 === iso3)
  .map((f) => slim(f, { source: f.properties.name, label: [f.properties.longitude, f.properties.latitude] }));

const rivers = load("ne_10m_rivers_lake_centerlines")
  .features.filter((f) => f.properties.featurecla !== "Lake Centerline" && touchesBox(f.geometry))
  .map((f) => slim(f, { name: f.properties.name ?? "", rank: f.properties.scalerank }));

const lakes = load("ne_10m_lakes")
  .features.filter((f) => touchesBox(f.geometry))
  .map((f) => slim(f, { name: f.properties.name ?? "" }));

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ source: "Natural Earth 1:10m (public domain)", provinces, rivers, lakes }));
console.log(`${out}: ${provinces.length} provinces, ${rivers.length} rivers, ${lakes.length} lakes, ${Math.round(readFileSync(out).length / 1024)} KB`);
