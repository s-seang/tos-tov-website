/* =============================================================
   MAP ZOOM
   When a country is opened, the world map itself zooms in on it
   (no card). Then:
   1. place dots + names are drawn on top of the map
   2. hovering, focusing or tapping a place shows its photo
   Markup + styles: components/world/WorldExplorer.astro
   ============================================================= */
import { countryData, worldMap, type PlaceInfo } from "./data";

/* ---------- Grab the elements we need ---------- */
const frame = document.querySelector<HTMLElement>("[data-map-frame]");
const spots = document.querySelector<HTMLElement>("[data-map-spots]");
const head = document.querySelector<HTMLElement>("[data-zoom-head]");
const nameEl = document.querySelector<HTMLElement>("[data-zoom-name]");
const taglineEl = document.querySelector<HTMLElement>("[data-zoom-tagline]");
const pop = document.querySelector<HTMLElement>("[data-place-pop]");
const popImg = document.querySelector<HTMLImageElement>("[data-place-pop-img]");
const popName = document.querySelector<HTMLElement>("[data-place-pop-name]");
const popKind = document.querySelector<HTMLElement>("[data-place-pop-kind]");

/* =============================================================
   1. VIEW (the part of the map that is visible = SVG viewBox)
   ============================================================= */
interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

const [hx, hy, hw, hh] = (worldMap?.getAttribute("viewBox") ?? "0 0 960 470").split(" ").map(Number);
/** The whole world (the map's starting view). */
const home: View = { x: hx, y: hy, w: hw, h: hh };
/** Width ÷ height of the map; every zoomed view keeps it so nothing stretches. */
const RATIO = hw / hh;

let view: View = { ...home };
let frameId = 0;

function setView(v: View): void {
  view = v;
  worldMap?.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
}

/** The area to show for a country (from data-box, made at build time). */
function viewFor(id: string): View {
  const source = worldMap?.querySelector<SVGPathElement>(`.map__countries path[data-id="${id}"]`);
  const [x, y, w, h] = (source?.dataset.box ?? `${hx},${hy},${hw},${hh}`).split(",").map(Number);

  // Space around the country (more on top, where the name sits),
  // a minimum size for tiny countries, then match the map's shape.
  let viewW = Math.max(w * 1.5, 30);
  let viewH = Math.max(h * 1.6, 30 / RATIO);
  if (viewW / viewH < RATIO) viewW = viewH * RATIO;
  else viewH = viewW / RATIO;

  return { x: x + w / 2 - viewW / 2, y: y + h * 0.45 - viewH / 2, w: viewW, h: viewH };
}

/* ---------- Smooth zoom between two views ----------
   Size changes geometrically (feels like a steady zoom),
   the centre moves in a straight line. */
function animateTo(target: View, done?: () => void): void {
  cancelAnimationFrame(frameId); // a newer zoom replaces the old one (its `done` never runs)

  const from = { ...view };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduceMotion ? 0 : 900;
  const start = performance.now();
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const fromCx = from.x + from.w / 2;
  const fromCy = from.y + from.h / 2;
  const toCx = target.x + target.w / 2;
  const toCy = target.y + target.h / 2;

  const step = (now: number) => {
    const t = duration ? Math.min((now - start) / duration, 1) : 1;
    const k = ease(t);
    const w = from.w * (target.w / from.w) ** k;
    const h = w / RATIO;
    const cx = fromCx + (toCx - fromCx) * k;
    const cy = fromCy + (toCy - fromCy) * k;
    setView({ x: cx - w / 2, y: cy - h / 2, w, h });

    if (t < 1) frameId = requestAnimationFrame(step);
    else done?.();
  };
  frameId = requestAnimationFrame(step);
}

/* =============================================================
   2. PLACE DOTS
   ============================================================= */
function drawPlaces(places: PlaceInfo[]): void {
  if (!spots) return;
  spots.replaceChildren();

  places.forEach((place, i) => {
    const left = ((place.xy[0] - view.x) / view.w) * 100;
    const top = ((place.xy[1] - view.y) / view.h) * 100;
    if (left < 0 || left > 100 || top < 0 || top > 100) return; // outside the view

    const spot = document.createElement("li");
    spot.className = `spot spot--${place.kind}`;
    spot.style.left = `${left}%`;
    spot.style.top = `${top}%`;
    spot.style.animationDelay = `${i * 0.07}s`;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "spot__button";
    button.textContent = place.name;
    button.addEventListener("pointerenter", () => showPop(place, spot));
    button.addEventListener("pointerleave", hidePop);
    button.addEventListener("focus", () => showPop(place, spot));
    button.addEventListener("blur", hidePop);
    button.addEventListener("click", () => showPop(place, spot)); // tap on touch screens

    spot.appendChild(button);
    spots.appendChild(spot);
  });

  placeLabels();
}

/* ---------- Keep labels from overlapping ----------
   Try each label on the right of its dot, then on the left.
   If both sides hit another label, the country name or the
   map edge, show the dot only (its name is in the photo pop-up). */
function placeLabels(): void {
  if (!spots) return;
  const area = spots.getBoundingClientRect();
  const taken: DOMRect[] = [];
  if (head && !head.hidden) taken.push(head.getBoundingClientRect());

  const overlaps = (r: DOMRect) =>
    r.left < area.left ||
    r.right > area.right ||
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
   3. PHOTO POP-UP (above the dot, or below it near the top edge)
   ============================================================= */
function showPop(place: PlaceInfo, spot: HTMLElement): void {
  if (!pop || !popName || !popKind || !popImg || !frame) return;

  popName.textContent = place.name;
  popKind.textContent = place.kind === "gem" ? "Hidden gem" : "Famous sight";
  popKind.dataset.kind = place.kind;
  if (place.image) {
    popImg.src = place.image;
    popImg.hidden = false;
  } else {
    popImg.hidden = true; // no photo yet: name only
  }
  pop.hidden = false;

  // Dot position in pixels, inside the map box (pop-up shares its corner)
  const dotX = (parseFloat(spot.style.left) / 100) * frame.clientWidth;
  const dotY = (parseFloat(spot.style.top) / 100) * frame.clientHeight;
  const half = pop.offsetWidth / 2;
  const below = dotY - pop.offsetHeight - 18 < 0;

  pop.classList.toggle("place-pop--below", below);
  pop.style.left = `${Math.min(Math.max(dotX, half), frame.clientWidth - half)}px`;
  pop.style.top = `${dotY}px`;
}

function hidePop(): void {
  if (pop) pop.hidden = true;
}

/* =============================================================
   PUBLIC
   ============================================================= */

/** Zoom the map onto a country and show its places. */
export function zoomIn(id: string, fallbackName: string): void {
  const country = countryData[id];

  spots?.replaceChildren();
  hidePop();

  if (nameEl) nameEl.textContent = country?.name ?? fallbackName;
  if (taglineEl) taglineEl.textContent = country?.tagline ?? "No travel guide here yet.";
  if (head) head.hidden = false;

  worldMap?.classList.add("is-zoomed");
  frame?.classList.add("is-zoomed");

  animateTo(viewFor(id), () => drawPlaces(country?.places ?? []));
  nameEl?.focus({ preventScroll: true }); // screen readers announce the country
}

/** Zoom back out to the whole world. */
export function zoomOut(): void {
  spots?.replaceChildren();
  hidePop();
  if (head) head.hidden = true;
  frame?.classList.remove("is-zoomed");

  animateTo(home, () => worldMap?.classList.remove("is-zoomed"));
}
