/* =============================================================
   MAP ZOOM
   When a country is opened, the world map itself zooms in on it
   (no card). Then:
   1. place dots are drawn on the map, each joined by a thin
      line to its name beside the country
   2. hovering, focusing or tapping a place shows its photo
   Markup + styles: components/world/WorldExplorer.astro
   ============================================================= */
import { countryData, worldMap, type PlaceInfo } from "./data";

/* ---------- Grab the elements we need ---------- */
const frame = document.querySelector<HTMLElement>("[data-map-frame]");
const spots = document.querySelector<HTMLElement>("[data-map-spots]");
const leaders = document.querySelector<SVGSVGElement>("[data-map-leaders]");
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
   2. PLACES: dot + leader line + name (like an atlas callout)
   Each place has a dot on its exact spot. Its name sits in a
   column beside the country (left or right, whichever side the
   place is on) and a thin line joins the two:

        ● ─────╮
                ╲______ Grand Canyon

   Names in a column are spaced so they never overlap.
   ============================================================= */
const SVG_NS = "http://www.w3.org/2000/svg";
const ROW = 30; // min px between two names in a column
const GAP = 56; // px from the outermost dot to its name column
const EDGE = 10; // px kept free at the frame edges
const RUN = 16; // px of flat line before the name

/** Places on screen now (kept so the layout can be redone on resize). */
let shown: PlaceInfo[] = [];

/** A place in frame pixels while laying out. */
interface Spot {
  place: PlaceInfo;
  x: number;
  y: number;
  side: "left" | "right";
  labelY: number;
  /** Where the line ends (the photo opens here, over the name). */
  endX: number;
  label: HTMLButtonElement;
}

function drawPlaces(places: PlaceInfo[]): void {
  if (!spots || !leaders || !frame) return;
  shown = places;
  spots.replaceChildren();
  leaders.replaceChildren();

  const W = frame.clientWidth;
  const H = frame.clientHeight;
  leaders.setAttribute("viewBox", `0 0 ${W} ${H}`);

  // Map units -> frame pixels; drop places outside the view
  const items: Spot[] = [];
  for (const place of places) {
    const x = ((place.xy[0] - view.x) / view.w) * W;
    const y = ((place.xy[1] - view.y) / view.h) * H;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    items.push({ place, x, y, side: "right", labelY: y, endX: x, label: document.createElement("button") });
  }
  if (!items.length) return;

  // Left or right column: split around the middle of the places
  const midX = items.reduce((sum, s) => sum + s.x, 0) / items.length;
  items.forEach((s) => (s.side = items.length > 1 && s.x < midX ? "left" : "right"));

  // Create the dots + name buttons (names first, so they can be measured)
  items.forEach((s, i) => {
    const dot = document.createElement("li");
    dot.className = `spot spot--${s.place.kind}`;
    dot.style.left = `${s.x}px`;
    dot.style.top = `${s.y}px`;
    dot.style.animationDelay = `${i * 0.06}s`;
    dot.setAttribute("aria-hidden", "true");
    // the dot itself also opens the photo (mouse only; keyboard uses the name)
    dot.addEventListener("pointerenter", () => activate(s, i));
    dot.addEventListener("pointerleave", () => deactivate(i));
    spots.appendChild(dot);

    const label = s.label;
    label.type = "button";
    label.className = `spot-label spot-label--${s.side}`;
    label.textContent = s.place.name;
    label.style.animationDelay = `${0.25 + i * 0.06}s`;
    label.addEventListener("pointerenter", () => activate(s, i));
    label.addEventListener("pointerleave", () => deactivate(i));
    label.addEventListener("focus", () => activate(s, i));
    label.addEventListener("blur", () => deactivate(i));
    label.addEventListener("click", () => activate(s, i)); // tap on touch screens
    const li = document.createElement("li");
    li.className = `spot-label-row spot-label-row--${s.side}`;
    li.appendChild(label);
    spots.appendChild(li);
  });

  // Keep names out of the country name block (top left)
  const headRect = head && !head.hidden ? head.getBoundingClientRect() : null;
  const frameRect = frame.getBoundingClientRect();
  const headBottom = headRect ? headRect.bottom - frameRect.top + 8 : 0;
  const headRight = headRect ? headRect.right - frameRect.left : 0;

  for (const side of ["left", "right"] as const) {
    const col = items.filter((s) => s.side === side).sort((a, b) => a.y - b.y);
    if (!col.length) continue;

    // Column x: just past the outermost dot on that side, kept inside the frame
    const widest = Math.max(...col.map((s) => s.label.offsetWidth));
    let colX =
      side === "right" ? Math.max(...col.map((s) => s.x)) + GAP : Math.min(...col.map((s) => s.x)) - GAP;
    colX =
      side === "right"
        ? Math.min(colX, W - EDGE - widest)
        : Math.max(colX, EDGE + widest);

    // Name heights: start at each dot's height, push down to avoid overlaps,
    // then pull the stack back up if it runs off the bottom.
    const top = side === "left" && colX - widest < headRight ? Math.max(EDGE, headBottom) : EDGE;
    let y = -Infinity;
    col.forEach((s) => {
      s.labelY = Math.max(s.y, y + ROW, top + ROW / 2);
      y = s.labelY;
    });
    const over = col[col.length - 1].labelY - (H - EDGE - ROW / 2);
    if (over > 0) col.forEach((s) => (s.labelY = Math.max(top + ROW / 2, s.labelY - over)));

    col.forEach((s, k) => {
      // Name button
      s.label.parentElement!.style.left = `${colX}px`;
      s.label.parentElement!.style.top = `${s.labelY}px`;

      // Leader line: dot -> bend -> flat run -> name
      const bendX = side === "right" ? colX - RUN : colX + RUN;
      const end = side === "right" ? colX - 4 : colX + 4;
      s.endX = end;
      const line = document.createElementNS(SVG_NS, "polyline");
      line.setAttribute("points", `${s.x},${s.y} ${bendX},${s.labelY} ${end},${s.labelY}`);
      line.setAttribute("class", "leader");
      line.style.animationDelay = `${0.1 + k * 0.06}s`;
      line.dataset.index = String(items.indexOf(s));
      leaders.appendChild(line);
    });
  }
}

/** Highlight a place (its line + name) and show its photo. */
function activate(s: Spot, i: number): void {
  leaders?.querySelector(`[data-index="${i}"]`)?.classList.add("is-active");
  s.label.classList.add("is-active");
  showPop(s.place, s.endX, s.labelY, s.side); // the photo opens at the end of the line
}
function deactivate(i: number): void {
  leaders?.querySelector(`[data-index="${i}"]`)?.classList.remove("is-active");
  spots?.querySelectorAll(".spot-label")[i]?.classList.remove("is-active");
  hidePop();
}

// Redo the layout when the window size changes (pixel positions go stale)
let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (shown.length && frame?.classList.contains("is-zoomed")) drawPlaces(shown);
  }, 150);
});

/* =============================================================
   3. PHOTO POP-UP (at the end of the leader line, over the name)
   ============================================================= */
function showPop(place: PlaceInfo, endX: number, endY: number, side: "left" | "right"): void {
  if (!pop || !popName || !popKind || !popImg || !frame) return;

  popName.textContent = place.name;
  popKind.textContent = place.kind === "gem" ? "Hidden gem" : "Famous sight";
  popKind.dataset.kind = place.kind;
  if (place.image) {
    // Fade the photo in once it is ready (no flash of the last place's photo)
    if (popImg.getAttribute("src") !== place.image) {
      popImg.classList.remove("is-loaded");
      popImg.src = place.image;
    }
    popImg.hidden = false;
    if (popImg.complete) popImg.classList.add("is-loaded");
    else popImg.onload = () => popImg.classList.add("is-loaded");
  } else {
    popImg.hidden = true; // no photo yet: name only
  }
  pop.hidden = false;

  // The photo starts where the line ends and grows outward (away from the
  // country), centred on the line. Kept inside the map box.
  const w = pop.offsetWidth;
  const h = pop.offsetHeight;
  const W = frame.clientWidth;
  const H = frame.clientHeight;
  let left = side === "right" ? endX : endX - w;
  left = Math.min(Math.max(left, 0), W - w);
  const top = Math.min(Math.max(endY - h / 2, 0), H - h);

  pop.classList.toggle("place-pop--left", side === "left");
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

function hidePop(): void {
  if (pop) pop.hidden = true;
}

/** Remove all dots, names and lines. */
function clearPlaces(): void {
  shown = [];
  spots?.replaceChildren();
  leaders?.replaceChildren();
}

/* =============================================================
   PUBLIC
   ============================================================= */

/** Zoom the map onto a country and show its places. */
export function zoomIn(id: string, fallbackName: string): void {
  const country = countryData[id];

  clearPlaces();
  hidePop();

  if (nameEl) nameEl.textContent = country?.name ?? fallbackName;
  if (taglineEl) taglineEl.textContent = country?.tagline ?? "No travel guide here yet.";
  if (head) head.hidden = false;

  worldMap?.classList.add("is-zoomed");
  frame?.classList.add("is-zoomed");

  // Start loading the place photos now, so the pop-ups open instantly
  country?.places.forEach((p) => {
    if (p.image) new Image().src = p.image;
  });

  animateTo(viewFor(id), () => drawPlaces(country?.places ?? []));
  nameEl?.focus({ preventScroll: true }); // screen readers announce the country
}

/** Zoom back out to the whole world. */
export function zoomOut(): void {
  clearPlaces();
  hidePop();
  if (head) head.hidden = true;
  frame?.classList.remove("is-zoomed");

  animateTo(home, () => worldMap?.classList.remove("is-zoomed"));
}
