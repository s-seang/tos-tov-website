/* =============================================================
   WORLD MAP — MAIN
   Connects the pieces:
   - tooltip.ts     hover card on the world map
   - countryCard.ts the card on the right
   - backdrop.ts    the hero background photo
   Open:  click a country (or Enter on a dot)
   Close: "← World map", click anywhere outside the card, or Esc
   ============================================================= */
import { countryFrom, worldMap } from "./data";
import { hideTooltip } from "./tooltip";
import { fillCard } from "./countryCard";
import { showBackdrop, hideBackdrop } from "./backdrop";

const explorer = document.querySelector<HTMLElement>("[data-explorer]");
const cardBox = document.querySelector<HTMLElement>("[data-explorer-card]");

// Remember what opened the card, to return keyboard focus on close
let lastTrigger: SVGElement | null = null;

/* ---------- Highlight a country on the world map ---------- */
function setSelected(id: string | null): void {
  worldMap?.querySelectorAll(".is-selected").forEach((el) => el.classList.remove("is-selected"));
  if (id) worldMap?.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.classList.add("is-selected"));
}

/* =============================================================
   OPEN
   ============================================================= */
function openCountry(id: string, name: string): void {
  if (!explorer) return;

  hideTooltip();
  setSelected(id);
  showBackdrop(id);
  explorer.classList.add("is-open"); // map slides left, card slides in
  fillCard(id, name);

  // On small screens the card is under the map: scroll to it
  if (window.matchMedia("(max-width: 860px)").matches) {
    cardBox?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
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

// "Open the Cambodia guide" button on the "no guide yet" card
cardBox?.querySelectorAll<HTMLButtonElement>("[data-open-country]").forEach((button) => {
  button.addEventListener("click", () => openCountry(button.dataset.openCountry ?? "", ""));
});

/* =============================================================
   CLOSE (map slides back to the centre)
   ============================================================= */
function closeCountry(): void {
  if (!explorer?.classList.contains("is-open")) return;
  explorer.classList.remove("is-open");
  setSelected(null);
  hideBackdrop();
  lastTrigger?.focus?.({ preventScroll: true });
}

// "← World map" button
cardBox?.querySelector("[data-ccard-back]")?.addEventListener("click", closeCountry);

// Click anywhere outside the card. Clicks on a country switch to it instead.
document.addEventListener("click", (event) => {
  if (cardBox?.contains(event.target as Node)) return;
  if (countryFrom(event.target)) return;
  closeCountry();
});

// Esc (ignored while the booking pop-up is open — it closes itself)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeCountry();
});
