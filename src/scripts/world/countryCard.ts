/* =============================================================
   COUNTRY CARD
   Fills the card on the right when a country is opened:
   1. zooms a copy of the world map onto the country
   2. draws the place dots (labels move to avoid overlaps)
   3. fills in the details and the two place lists
   Markup + styles: components/world/CountryCard.astro
   ============================================================= */
import { countryData, worldMap, type PlaceInfo } from "./data";

const SVG_NS = "http://www.w3.org/2000/svg";

/* ---------- Grab the elements we need ---------- */
const card = document.querySelector<HTMLElement>("[data-ccard]");
const nameEl = card?.querySelector<HTMLElement>("[data-ccard-name]");
const taglineEl = card?.querySelector<HTMLElement>("[data-ccard-tagline]");
const svg = card?.querySelector<SVGSVGElement>("[data-ccard-svg]");
const mapBox = svg?.parentElement;
const spots = card?.querySelector<HTMLElement>("[data-ccard-spots]");
const empty = card?.querySelector<HTMLElement>("[data-ccard-empty]");
const info = card?.querySelector<HTMLElement>("[data-ccard-info]");
const noGuide = card?.querySelector<HTMLElement>("[data-ccard-noguide]");
const summary = card?.querySelector<HTMLElement>("[data-ccard-summary]");
const iconList = card?.querySelector<HTMLElement>('[data-ccard-list="icon"]');
const gemList = card?.querySelector<HTMLElement>('[data-ccard-list="gem"]');
const bookLink = card?.querySelector<HTMLElement>("[data-ccard-book]");

/* =============================================================
   1. COPY THE WORLD SHAPES INTO THE CARD (once, on page load)
   Plain paths only (no classes), so the world map's hover
   styles don't apply inside the card.
   ============================================================= */
const shapes = new Map<string, SVGPathElement>();

worldMap?.querySelectorAll<SVGPathElement>(".map__countries path").forEach((source) => {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", source.getAttribute("d") ?? "");
  svg?.appendChild(path);
  shapes.set(source.dataset.id ?? "", path);
});

/* =============================================================
   2. ZOOM TO A COUNTRY
   ============================================================= */

/** Current visible area, used to place the dots. */
let view = { x: 0, y: 0, w: 1, h: 1 };

function zoomTo(id: string): void {
  if (!svg || !mapBox) return;

  // Highlight the country and move it on top of its neighbours
  svg.querySelector(".is-focus")?.classList.remove("is-focus");
  const focus = shapes.get(id);
  if (focus) {
    focus.classList.add("is-focus");
    svg.appendChild(focus);
  }

  // The area to show comes from the world map path (data-box, made at build time)
  const source = worldMap?.querySelector<SVGPathElement>(`.map__countries path[data-id="${id}"]`);
  const [x, y, w, h] = (source?.dataset.box ?? "0,0,960,470").split(",").map(Number);

  // Add some space around the country, keep a minimum size for tiny countries,
  // then stretch to the card's shape so nothing is distorted.
  const ratio = mapBox.clientWidth / mapBox.clientHeight || 2;
  let viewW = Math.max(w * 1.3, 24);
  let viewH = Math.max(h * 1.3, 24 / ratio);
  if (viewW / viewH < ratio) viewW = viewH * ratio;
  else viewH = viewW / ratio;

  view = { x: x + w / 2 - viewW / 2, y: y + h / 2 - viewH / 2, w: viewW, h: viewH };
  svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
}

/* =============================================================
   3. PLACES (dots on the map + the two lists under it)
   ============================================================= */

function drawPlaces(places: PlaceInfo[]): void {
  if (!spots || !iconList || !gemList) return;
  spots.replaceChildren();
  iconList.replaceChildren();
  gemList.replaceChildren();

  places.forEach((place, i) => {
    // Dot + label, positioned as a percentage of the visible area
    const spot = document.createElement("li");
    spot.className = `spot spot--${place.kind}`;
    spot.style.left = `${((place.xy[0] - view.x) / view.w) * 100}%`;
    spot.style.top = `${((place.xy[1] - view.y) / view.h) * 100}%`;
    spot.style.animationDelay = `${0.3 + i * 0.06}s`;
    spot.textContent = place.name;
    spot.title = place.name;
    spots.appendChild(spot);

    // Same place in the matching list
    const item = document.createElement("li");
    item.textContent = place.name;
    (place.kind === "gem" ? gemList : iconList).appendChild(item);
  });

  placeLabels();
}

/* ---------- Keep labels from overlapping ----------
   Try each label on the right of its dot, then on the left.
   If both sides hit another label (or the card edge), show the
   dot only; its name appears on hover and in the lists below. */
function placeLabels(): void {
  if (!spots) return;
  const area = spots.getBoundingClientRect();
  const taken: DOMRect[] = [];

  const overlaps = (r: DOMRect) =>
    r.left < area.left || r.right > area.right ||
    taken.some((t) => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top);

  spots.querySelectorAll<HTMLElement>(".spot").forEach((spot) => {
    for (const side of ["right", "left"] as const) {
      spot.classList.toggle("spot--left", side === "left");
      const rect = spot.getBoundingClientRect();
      if (!overlaps(rect)) {
        taken.push(rect);
        return;
      }
    }
    spot.classList.remove("spot--left");
    spot.classList.add("spot--quiet");
  });
}

/* =============================================================
   PUBLIC: fill the card for one country
   ============================================================= */
export function fillCard(id: string, name: string): void {
  const country = countryData[id];

  if (nameEl) nameEl.textContent = country?.name ?? name;
  if (taglineEl) taglineEl.textContent = country?.tagline ?? "";
  zoomTo(id);
  drawPlaces(country?.places ?? []);

  // Guide vs. "no guide yet"
  if (empty) empty.hidden = Boolean(country);
  if (info) info.hidden = !country;
  if (noGuide) noGuide.hidden = Boolean(country);

  if (country) {
    if (summary) summary.textContent = country.summary;
    (["capital", "language", "currency", "bestTime"] as const).forEach((key) => {
      const el = card?.querySelector<HTMLElement>(`[data-ccard-fact="${key}"]`);
      if (el) el.textContent = country[key];
    });
    if (bookLink) bookLink.hidden = id !== "116"; // booking is Cambodia-only for now
  }

  // Move focus to the name so screen readers announce the country
  nameEl?.focus({ preventScroll: true });
}
