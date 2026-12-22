/* =============================================================
   WORLD DATA (shared by the world-map scripts)
   Reads the country JSON that WorldExplorer.astro puts in the page.
   ============================================================= */

/** A place dot on the country card (x/y already in map units). */
export interface PlaceInfo {
  name: string;
  kind: "icon" | "gem";
  xy: [number, number];
}

/** Everything the scripts know about a country with a guide. */
export interface CountryInfo {
  name: string;
  image: string;
  tagline: string;
  backdrop: string;
  summary: string;
  capital: string;
  language: string;
  currency: string;
  bestTime: string;
  places: PlaceInfo[];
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
