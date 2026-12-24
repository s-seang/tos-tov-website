/* =============================================================
   WORLD MAP — MAIN
   Connects the pieces:
   - tooltip.ts  hover card on the world map
   - zoom.ts     zooms the map onto a country, place pins + photo strip
   - backdrop.ts the hero background photo
   - ../guide.ts the country guide under the hero
   Open:  click a country (or Enter on a dot)
   Close: click the sea / outside the map, or press Esc
   ============================================================= */
import { countryFrom, worldMap } from "./data";
import { hideTooltip } from "./tooltip";
import { zoomIn, zoomOut } from "./zoom";
import { showBackdrop, hideBackdrop } from "./backdrop";
import { showGuide } from "../guide";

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
  showGuide(id);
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
  showGuide(null);
  zoomOut();
  lastTrigger?.focus?.({ preventScroll: true });
}

// Back button (removed from the page; kept harmless if it returns)
document.querySelector("[data-zoom-back]")?.addEventListener("click", closeCountry);

// "Explore Cambodia" (shown for countries without a guide)
document.querySelectorAll<HTMLButtonElement>("[data-open-country]").forEach((button) => {
  button.addEventListener("click", () => openCountry(button.dataset.openCountry ?? "", ""));
});

// Click the sea / empty space in the map area. Clicks on a country switch
// to it; clicks on the places or the country name keep it open. Clicks
// further down the page (the country guide, videos) never close it.
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-explorer]")) return;
  if (countryFrom(event.target)) return;
  if (event.target.closest("[data-zoom-ui]")) return;
  closeCountry();
});

// Esc (ignored while the booking pop-up is open — it closes itself)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeCountry();
});

/* =============================================================
   OPEN FROM THE ADDRESS: /?country=392 opens Japan
   (used by "Open on map" on the Search page)
   ============================================================= */
const startId = new URLSearchParams(location.search).get("country");
if (startId) {
  const target = worldMap?.querySelector<SVGElement>(`.map__countries [data-id="${CSS.escape(startId)}"]`);
  if (target) {
    lastTrigger = worldMap?.querySelector<SVGElement>(`.marker[data-id="${CSS.escape(startId)}"]`) ?? null;
    worldMap?.scrollIntoView({ block: "center" });
    openCountry(startId, target.dataset.name ?? "");
  }
}