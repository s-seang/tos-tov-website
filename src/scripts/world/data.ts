/* =============================================================
   WORLD DATA (shared by the world-map scripts)
   Reads the country JSON that WorldExplorer.astro puts in the page.
   ============================================================= */

/** A place dot on the zoomed-in map (x/y already in map units). */
export interface PlaceInfo {
  name: string;
  kind: "icon" | "gem";
  /** Photo shown when the place is hovered / tapped (optional). */
  image?: string;
  xy: [number, number];
}

/** Everything the scripts know about a country with a guide. */
export interface CountryInfo {
  name: string;
  image: string;
  tagline: string;
  backdrop: string;
  /** Names for the zoomed-in map (provinces, towns, seas), if this country has a detail map. */
  labels?: { text: string; kind: string; xy: [number, number] }[];
  /** Area to zoom to: main land + places, [x, y, width, height] (made at build time). */
  box?: [number, number, number, number];
  places: PlaceInfo[];
  /** Trip planner page, e.g. "/plan/cambodia" (only countries in trips.ts). */
  plan?: string;
}

const dataEl = document.querySelector<HTMLScriptElement>("[data-country-data]");

/** Countries with a guide, keyed by map id (e.g. "116" = Cambodia). */
export const countryData: Record<string, CountryInfo> = JSON.parse(dataEl?.textContent ?? "{}");

/** The world map <svg>. */
export const worldMap = document.querySelector<SVGSVGElement>("[data-world-map]");

/** Find the country (path or marker) under an event target. */
export function countryFrom(target: EventTarget | null): SVGElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest<SVGElement>("[data-world-map] [data-id]");
}
