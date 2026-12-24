/* =============================================================
   HOVER CARD
   Small card with photo + name that follows the cursor over
   the world map. Markup: components/world/CountryTooltip.astro
   ============================================================= */
import { countryData, countryFrom, worldMap } from "./data";

const tooltip = document.querySelector<HTMLElement>("[data-map-tooltip]");
const photo = document.querySelector<HTMLImageElement>("[data-tooltip-photo]");
const nameEl = document.querySelector<HTMLElement>("[data-tooltip-name]");
const lineEl = document.querySelector<HTMLElement>("[data-tooltip-line]");

/* ---------- Fill + show ---------- */
function showTooltip(country: SVGElement, clientX: number, clientY: number): void {
  if (!tooltip || !photo || !nameEl || !lineEl) return;

  const id = country.dataset.id ?? "";
  const info = countryData[id];

  // Only update the content when the hovered country changes
  if (tooltip.dataset.current !== id) {
    tooltip.dataset.current = id;
    nameEl.textContent = country.dataset.name ?? "";
    lineEl.textContent = info ? info.tagline : "No guide yet";
    if (info) {
      photo.src = info.image;
      photo.hidden = false;
    } else {
      photo.hidden = true;
    }
  }

  moveTooltip(clientX, clientY);
  tooltip.hidden = false;
}

/* ---------- Position: above the cursor, kept inside the map ---------- */
function moveTooltip(clientX: number, clientY: number): void {
  const box = tooltip?.parentElement?.getBoundingClientRect();
  if (!tooltip || !box) return;

  const halfWidth = tooltip.offsetWidth / 2;
  const cursorX = clientX - box.left;
  const x = Math.min(Math.max(cursorX, halfWidth), box.width - halfWidth);
  tooltip.style.left = `${x}px`;
  // Near a map edge the card is nudged inward: keep its pointer under the cursor
  const shift = Math.max(-(halfWidth - 16), Math.min(halfWidth - 16, cursorX - x));
  tooltip.style.setProperty("--arrow-shift", `${shift}px`);
  tooltip.style.top = `${clientY - box.top}px`;
}

/* ---------- Hide (also used when a country is opened) ---------- */
export function hideTooltip(): void {
  if (tooltip) tooltip.hidden = true;
}

/* ---------- Events ---------- */
worldMap?.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return; // no hover on touch screens
  // Zoomed in: no hover card on the open country (its places are shown);
  // neighbours still preview, so it is clear you can hop to them.
  const country = countryFrom(event.target);
  if (country?.classList.contains("is-selected") && worldMap?.classList.contains("is-zoomed")) return hideTooltip();
  if (country) showTooltip(country, event.clientX, event.clientY);
  else hideTooltip();
});
worldMap?.addEventListener("pointerleave", hideTooltip);
