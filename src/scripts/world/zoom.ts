/* =============================================================
   MAP ZOOM
   When a country is opened, the world map itself zooms in on it.
   Then:
   1. each place gets a pin on the map (name beside it when
      there is room)
   2. a strip of photo cards shows every place
   Pins and cards are linked: hover / focus / tap one and the
   other lights up. Clicking a card jumps to that place's photo
   and video in the country guide below (scripts/guide.ts).
   Markup + styles: components/world/WorldExplorer.astro
   ============================================================= */
import { countryData, worldMap, type PlaceInfo } from "./data";
import { goToPlace } from "../guide";

/* ---------- Grab the elements we need ---------- */
const frame = document.querySelector<HTMLElement>("[data-map-frame]");
const pins = document.querySelector<HTMLElement>("[data-map-pins]");
const mapLabels = document.querySelector<HTMLElement>("[data-map-labels]");
const head = document.querySelector<HTMLElement>("[data-zoom-head]");
const nameEl = document.querySelector<HTMLElement>("[data-zoom-name]");
const taglineEl = document.querySelector<HTMLElement>("[data-zoom-tagline]");
const planLink = document.querySelector<HTMLAnchorElement>("[data-zoom-plan]");
const strip = document.querySelector<HTMLElement>("[data-place-strip]");
const explorer = document.querySelector<HTMLElement>("[data-explorer]");
const stripList = document.querySelector<HTMLElement>("[data-strip-list]");
const stripEmpty = document.querySelector<HTMLElement>("[data-strip-empty]");
const stripEmptyName = document.querySelector<HTMLElement>("[data-strip-empty-name]");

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

let view: View = { ...home };
let frameId = 0;
/** The open country (null = whole world). */
let currentId: string | null = null;

function setView(v: View): void {
  view = v;
  worldMap?.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
}

/** Pixels of the map covered by the name block and the photo strip.
    The name block (name, back button, "Plan your trip") sits in the top-left
    corner on big screens: it covers the LEFT side, not the whole top, so the
    country is centred in the open space to its right and can be big.
    (On small screens both sit outside the map, so nothing is covered.) */
function coveredEdges(): { top: number; bottom: number; left: number } {
  const overlays = (el: HTMLElement | null) =>
    el && !el.hidden && getComputedStyle(el).position === "absolute";
  return {
    top: 16,
    bottom: overlays(strip) ? strip!.offsetHeight + 16 : 16,
    left: overlays(head) ? head!.offsetLeft + head!.offsetWidth + 24 : 0,
  };
}

/** True if a label's box would sit under the name block. */
function underHead(r: DOMRect): boolean {
  if (!head || head.hidden || getComputedStyle(head).position !== "absolute") return false;
  const h = head.getBoundingClientRect();
  return r.left < h.right + 8 && r.right > h.left - 8 && r.top < h.bottom + 8 && r.bottom > h.top - 8;
}

/** The area to show so the country fills the free part of the map. */
function viewFor(id: string): View {
  if (!frame) return home;
  const source = worldMap?.querySelector<SVGPathElement>(`.map__countries path[data-id="${id}"]`);
  const [x, y, w, h] =
    countryData[id]?.box ?? (source?.dataset.box ?? `${hx},${hy},${hw},${hh}`).split(",").map(Number);

  const W = frame.clientWidth;
  const H = frame.clientHeight;
  const { top, bottom, left } = coveredEdges();
  const side = 32;
  const freeLeft = Math.max(left, side);
  const freeW = Math.max(W - freeLeft - side, 100);
  const freeH = Math.max(H - top - bottom, 80);

  // Map units per pixel: the country (plus a margin) must fit the free area;
  // tiny countries don't zoom in further than a 30-unit-wide view.
  const scale = Math.max((w * 1.15) / freeW, (h * 1.15) / freeH, 30 / W);

  // Country centre goes to the centre of the free area, nudged up a little
  // so the map sits clear of the photo strip (only when the strip covers the map)
  const lift = bottom > 16 ? 40 : 0;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return { x: cx - (freeLeft + freeW / 2) * scale, y: cy - (top + freeH / 2 - lift) * scale, w: W * scale, h: H * scale };
}

/* ---------- Smooth zoom between two views ----------
   The camera path used by map apps ("smooth and efficient zooming and
   panning", van Wijk & Nuij 2003, as in d3.interpolateZoom): for a long
   hop it pulls back a little while travelling, then glides in, all in
   one continuous motion, instead of sliding and zooming separately.
   The duration follows the length of the path (short hops are quick,
   long ones take a little longer), eased in and out. */
const RHO = Math.SQRT2; // how much it pulls back on long hops (d3's default)

/** Point on the path at t (0..1): centre x, centre y, view width */
function zoomPath(
  [x0, y0, w0]: [number, number, number],
  [x1, y1, w1]: [number, number, number],
): { at: (t: number) => [number, number, number]; length: number } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-9) {
    // Same centre: just zoom
    const S = Math.log(w1 / w0) / RHO;
    return { at: (t) => [x0 + t * dx, y0 + t * dy, w0 * Math.exp(RHO * t * S)], length: Math.abs(S) };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d2) / (2 * w0 * RHO * RHO * d1);
  const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d2) / (2 * w1 * RHO * RHO * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / RHO;
  return {
    at: (t) => {
      const s = t * S;
      const u = (w0 / (RHO * RHO * d1)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));
      return [x0 + u * dx, y0 + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0)];
    },
    length: Math.abs(S),
  };
}

function animateTo(target: View, done?: () => void): void {
  cancelAnimationFrame(frameId); // a newer zoom replaces the old one (its `done` never runs)

  const from = { ...view };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ratio = target.w / target.h;
  const path = zoomPath([from.x + from.w / 2, from.y + from.h / 2, from.w], [target.x + target.w / 2, target.y + target.h / 2, target.w]);
  // 0.7 s for a small hop, up to 1.5 s for the longest
  const duration = reduceMotion ? 0 : Math.min(1500, Math.max(700, path.length * 520));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const start = performance.now();
  worldMap?.classList.add("is-moving");

  const step = (now: number) => {
    const t = duration ? Math.min((now - start) / duration, 1) : 1;
    const [cx, cy, w] = t < 1 ? path.at(ease(t)) : [target.x + target.w / 2, target.y + target.h / 2, target.w];
    const h = w / ratio;
    setView({ x: cx - w / 2, y: cy - h / 2, w, h });

    if (t < 1) frameId = requestAnimationFrame(step);
    else {
      worldMap?.classList.remove("is-moving");
      done?.();
    }
  };
  frameId = requestAnimationFrame(step);
}

/* =============================================================
   2. PINS (dots on the map)
   ============================================================= */
let places: PlaceInfo[] = [];

function drawPins(): void {
  if (!pins || !frame) return;
  pins.replaceChildren();

  places.forEach((place, i) => {
    const left = ((place.xy[0] - view.x) / view.w) * 100;
    const top = ((place.xy[1] - view.y) / view.h) * 100;
    if (left < 0 || left > 100 || top < 0 || top > 100) return; // outside the view

    const pin = document.createElement("li");
    pin.className = `pin pin--${place.kind}`;
    pin.dataset.index = String(i);
    pin.style.left = `${left}%`;
    pin.style.top = `${top}%`;
    pin.style.animationDelay = `${i * 0.06}s`;

    const dot = document.createElement("span");
    dot.className = "pin__dot";
    const label = document.createElement("span");
    label.className = "pin__label";
    label.textContent = place.name;
    pin.append(dot, label);

    // Mouse: hover previews, click selects. (Keyboard + screen readers use the cards.)
    pin.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") setHover(i, true);
    });
    pin.addEventListener("pointerleave", () => setHover(null));
    pin.addEventListener("click", () => select(i, true));

    pins.appendChild(pin);
  });

  placeLabels();
  drawMapLabels();
  render();
}

/* =============================================================
   2b. MAP NAMES for detailed countries (provinces, towns, seas)
   Written after the pins, which keep priority. Labels come in
   priority order (capital, cities, water, towns, provinces); each
   one that would overlap something already placed is hidden.
   ============================================================= */
function drawMapLabels(): void {
  if (!mapLabels || !frame || !pins) return;
  mapLabels.replaceChildren();
  const labels = currentId ? countryData[currentId]?.labels : undefined;
  if (!labels?.length) return;

  const area = frame.getBoundingClientRect();
  const { top, bottom } = coveredEdges();
  const taken: DOMRect[] = [];
  pins.classList.add("is-measuring");
  pins.querySelectorAll<HTMLElement>(".pin__dot, .pin:not(.pin--compact) .pin__label").forEach((el) =>
    taken.push(el.getBoundingClientRect()),
  );
  pins.classList.remove("is-measuring");

  const pad = 3;
  const clashes = (r: DOMRect) =>
    r.left < area.left + 6 ||
    r.right > area.right - 6 ||
    r.top < area.top + top - 8 ||
    r.bottom > area.bottom - bottom + 8 ||
    underHead(r) ||
    taken.some((t) => r.left < t.right + pad && r.right + pad > t.left && r.top < t.bottom + pad && r.bottom + pad > t.top);

  labels.forEach((label, i) => {
    const left = ((label.xy[0] - view.x) / view.w) * 100;
    const top = ((label.xy[1] - view.y) / view.h) * 100;
    if (left < -5 || left > 105 || top < -5 || top > 105) return;

    const li = document.createElement("li");
    li.className = `ml--${label.kind}`;
    li.textContent = label.text;
    li.style.left = `${left}%`;
    li.style.top = `${top}%`;
    li.style.animationDelay = `${0.1 + Math.min(i, 20) * 0.02}s`;
    mapLabels.appendChild(li);

    // Towns try their name right of the dot, then left, above, below
    const sides = /town|city|capital/.test(label.kind) ? ["right", "left", "up", "down"] : ["centre"];
    for (const side of sides) {
      li.classList.toggle("ml--left", side === "left");
      li.classList.toggle("ml--up", side === "up");
      li.classList.toggle("ml--down", side === "down");
      const r = li.getBoundingClientRect();
      if (!clashes(r)) {
        taken.push(r);
        return;
      }
    }
    // The capital always shows (on the right). Place names it covers
    // step aside: their pin shows the dot only (name on hover + in the strip).
    if (label.kind === "capital") {
      li.classList.remove("ml--left", "ml--up", "ml--down");
      const r = li.getBoundingClientRect();
      pins.querySelectorAll<HTMLElement>(".pin:not(.pin--compact)").forEach((pin) => {
        const t = pin.querySelector<HTMLElement>(".pin__label")!.getBoundingClientRect();
        if (r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top) pin.classList.add("pin--compact");
      });
      taken.push(r);
      return;
    }
    li.classList.add("ml--hidden");
  });
}

/* ---------- Names beside the pins, only where they fit ----------
   Try right of the pin, then left. If both sides hit another
   name, the map edge or the covered top/bottom, show the dot
   only (the full name is on the card and shows on hover). */
function placeLabels(): void {
  if (!pins || !frame) return;
  // Measure at full size (the pins are still popping in)
  pins.classList.add("is-measuring");

  const area = frame.getBoundingClientRect();
  const { top, bottom } = coveredEdges();
  const dots = new Map<HTMLElement, DOMRect>();
  pins.querySelectorAll<HTMLElement>(".pin").forEach((pin) => {
    dots.set(pin, pin.querySelector<HTMLElement>(".pin__dot")!.getBoundingClientRect());
  });
  const labels: DOMRect[] = [];
  const hits = (a: DOMRect, b: DOMRect) =>
    a.left < b.right + 4 && a.right + 4 > b.left && a.top < b.bottom && a.bottom > b.top;

  const blocked = (r: DOMRect, own: HTMLElement) =>
    r.left < area.left + 4 ||
    r.right > area.right - 4 ||
    r.top < area.top + top - 12 ||
    r.bottom > area.bottom - bottom + 12 ||
    underHead(r) ||
    labels.some((t) => hits(r, t)) ||
    [...dots].some(([pin, d]) => pin !== own && hits(r, d));

  pins.querySelectorAll<HTMLElement>(".pin").forEach((pin) => {
    const label = pin.querySelector<HTMLElement>(".pin__label")!;
    pin.classList.remove("pin--left", "pin--compact");
    for (const side of ["right", "left"] as const) {
      pin.classList.toggle("pin--left", side === "left");
      const rect = label.getBoundingClientRect();
      if (!blocked(rect, pin)) {
        labels.push(rect);
        return;
      }
    }
    pin.classList.remove("pin--left");
    pin.classList.add("pin--compact"); // dot only; name appears when active
  });

  pins.classList.remove("is-measuring");
}

/* =============================================================
   3. PHOTO STRIP (one card per place)
   ============================================================= */
function fillStrip(countryName: string, hasGuide: boolean): void {
  if (!stripList || !stripEmpty) return;
  stripList.replaceChildren();
  stripEmpty.hidden = hasGuide;
  stripList.hidden = !hasGuide;
  if (stripEmptyName) stripEmptyName.textContent = countryName;

  places.forEach((place, i) => {
    const li = document.createElement("li");
    li.style.animationDelay = `${0.05 + i * 0.05}s`;

    const card = document.createElement("button");
    card.type = "button";
    card.className = `place-card place-card--${place.kind}`;
    card.dataset.placeIndex = String(i);
    card.setAttribute("aria-pressed", "false");
    const kind = place.kind === "gem" ? "Hidden gem" : "Famous sight";
    card.setAttribute("aria-label", `${place.name}, ${kind}. Show photo and video below`);

    const photo = document.createElement("span");
    photo.className = "place-card__photo";
    if (place.image) {
      const img = document.createElement("img");
      img.src = place.image;
      img.alt = "";
      img.decoding = "async";
      img.addEventListener("load", () => img.classList.add("is-loaded"));
      photo.appendChild(img);
    }

    const body = document.createElement("span");
    body.className = "place-card__body";
    body.innerHTML = `<span class="place-card__dot"></span><span class="place-card__text"><span class="place-card__name"></span><span class="place-card__kind"></span></span>`;
    body.querySelector(".place-card__name")!.textContent = place.name;
    body.querySelector(".place-card__kind")!.textContent = kind;

    card.append(photo, body);
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") setHover(i);
    });
    card.addEventListener("pointerleave", () => setHover(null));
    card.addEventListener("focus", () => setHover(i));
    card.addEventListener("blur", () => setHover(null));
    // Click: keep it lit on the map and jump to its photo + video in the guide below
    card.addEventListener("click", () => {
      selected = i;
      render();
      goToPlace(place.name);
    });

    li.appendChild(card);
    stripList.appendChild(li);
  });
}

/* =============================================================
   4. LINKING PINS + CARDS
   hover   = what the pointer / keyboard is on right now
   selected = what was last tapped / clicked (stays lit)
   ============================================================= */
let hover: number | null = null;
let selected: number | null = null;

function setHover(i: number | null, fromPin = false): void {
  hover = i;
  render();
  if (i !== null && fromPin) cardFor(i)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
}

function select(i: number, fromPin = false): void {
  selected = selected === i ? null : i; // tap again to clear
  render();
  if (selected !== null && fromPin) {
    cardFor(selected)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }
}

function cardFor(i: number): HTMLElement | null {
  return stripList?.querySelector<HTMLElement>(`[data-place-index="${i}"]`) ?? null;
}

function render(): void {
  const active = hover ?? selected;
  pins?.classList.toggle("has-active", active !== null);
  stripList?.classList.toggle("has-active", active !== null);
  pins?.querySelectorAll<HTMLElement>(".pin").forEach((pin) => {
    pin.classList.toggle("is-active", Number(pin.dataset.index) === active);
  });
  stripList?.querySelectorAll<HTMLElement>(".place-card").forEach((card) => {
    const i = Number(card.dataset.placeIndex);
    card.classList.toggle("is-active", i === active);
    card.setAttribute("aria-pressed", String(i === selected));
  });
}

/* ---------- Redo the layout when the window size changes ---------- */
let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (!currentId) return;
    cancelAnimationFrame(frameId);
    setView(viewFor(currentId));
    drawPins(); // also redraws the map names
  }, 150);
});

/* =============================================================
   PUBLIC
   ============================================================= */

/** Zoom the map onto a country and show its places. */
export function zoomIn(id: string, fallbackName: string): void {
  const country = countryData[id];
  const name = country?.name ?? fallbackName;
  currentId = id;
  places = country?.places ?? [];
  hover = null;
  selected = null;
  pins?.replaceChildren();
  mapLabels?.replaceChildren();
  // High-detail borders, provinces and rivers (WorldMap.astro) for countries that have them
  if (worldMap) {
    if (country?.labels?.length) worldMap.dataset.detailOn = id;
    else delete worldMap.dataset.detailOn;
  }

  // Fill in the name + strip first: the zoom leaves room for them
  if (nameEl) nameEl.textContent = name;
  if (taglineEl) {
    taglineEl.textContent = country
      ? `${country.tagline} · ${places.length} places`
      : "No travel guide here yet";
  }
  // "Plan your trip" → the planner page for this country (passes the country in the address)
  if (planLink) {
    planLink.hidden = !country?.plan;
    if (country?.plan) {
      planLink.href = country.plan;
      planLink.setAttribute("aria-label", `Plan your trip to ${name}`);
    }
  }
  fillStrip(name, Boolean(country));
  if (head) head.hidden = false;
  if (strip) strip.hidden = false;
  strip?.classList.remove("is-shown");
  stripList?.scrollTo({ left: 0 });
  // The strip appears under the map: grow the map area by exactly its height
  // so the (vertically centred) map doesn't jump up mid-zoom (Hero.astro)
  if (strip && explorer) {
    const gap = parseFloat(getComputedStyle(strip).marginTop) || 0;
    explorer.style.setProperty("--strip-space", `${strip.offsetHeight + gap}px`);
  }

  worldMap?.classList.add("is-zoomed");
  frame?.classList.add("is-zoomed");

  animateTo(viewFor(id), () => {
    drawPins();
    strip?.classList.add("is-shown");
  });
  // Strip slides in as the zoom settles (not after it), so it feels like one move
  window.setTimeout(() => strip?.classList.add("is-shown"), 450);
  nameEl?.focus({ preventScroll: true }); // screen readers announce the country
}

/** Zoom back out to the whole world. */
export function zoomOut(): void {
  currentId = null;
  places = [];
  pins?.replaceChildren();
  mapLabels?.replaceChildren();
  if (worldMap) delete worldMap.dataset.detailOn;
  if (head) head.hidden = true;
  if (strip) {
    strip.hidden = true;
    strip.classList.remove("is-shown");
  }
  explorer?.style.removeProperty("--strip-space");
  frame?.classList.remove("is-zoomed");

  animateTo(home, () => worldMap?.classList.remove("is-zoomed"));
}
