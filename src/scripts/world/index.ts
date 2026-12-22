/* =============================================================
   WORLD MAP — MAIN
   Connects the pieces:
   - tooltip.ts  hover card on the world map
   - zoom.ts     zooms the map onto a country, place dots + photos
   - backdrop.ts the hero background photo
   Open:  click a country (or Enter on a dot)
   Close: "← World map", click outside the country's places, or Esc
   ============================================================= */
import { countryFrom, worldMap } from "./data";
import { hideTooltip } from "./tooltip";
import { zoomIn, zoomOut } from "./zoom";
import { showBackdrop, hideBackdrop } from "./backdrop";

/** The country that is open (null = whole world). */
let current: string | null = null;
// Remember what opened the country, to return keyboard focus on close
let lastTrigger: SVGElement | null = null;

/* ---------- Highlight a country on the world map ---------- */
function setSelected(id: string | null): void {
  worldMap?.querySelectorAll(".is-selected").forEach((el) => el.classList.remove("is-selected"));
  if (id) worldMap?.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.classList.add("is-selected"));
}

/* =============================================================
   OPEN (zoom in)
   ============================================================= */
function openCountry(id: string, name: string): void {
  if (!id || id === current) return;
  current = id;

  hideTooltip();
  setSelected(id);
  showBackdrop(id);
  zoomIn(id, name);
}

// Click a country shape or dot
worldMap?.addEventListener("click", (event) => {
  const country = countryFrom(event.target);
  if (!country) return;
  lastTrigger = country;
  openCountry(country.dataset.id ?? "", country.dataset.name ?? "");
});

// Enter / Space on a focused dot
worldMap?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const country = countryFrom(event.target);
  if (!country) return;
  event.preventDefault();
  lastTrigger = country;
  openCountry(country.dataset.id ?? "", country.dataset.name ?? "");
});

/* =============================================================
   CLOSE (zoom back out to the world)
   ============================================================= */
function closeCountry(): void {
  if (!current) return;
  current = null;
  setSelected(null);
  hideBackdrop();
  zoomOut();
  lastTrigger?.focus?.({ preventScroll: true });
}

// "← World map" button
document.querySelector("[data-zoom-back]")?.addEventListener("click", closeCountry);

// Click anywhere else (sea, page). Clicks on a country switch to it;
// clicks on the places or the country name keep it open.
document.addEventListener("click", (event) => {
  if (countryFrom(event.target)) return;
  if (event.target instanceof Element && event.target.closest("[data-zoom-ui]")) return;
  closeCountry();
});

// Esc (ignored while the booking pop-up is open — it closes itself)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeCountry();
});
