/* =============================================================
   WORLD MAP INTERACTIONS
   1. Hover a country  → hover card with photo + name above cursor
   2. Click a country  → map slides left, details panel opens
   3. Close / Esc      → map slides back to the centre
   Markup: src/components/world/*.astro
   ============================================================= */

/* ---------- Types ---------- */
interface TooltipInfo {
  image: string;
  tagline: string;
}

/* ---------- Grab the elements we need ---------- */
const explorer = document.querySelector<HTMLElement>("[data-explorer]");
const map = document.querySelector<SVGSVGElement>("[data-world-map]");
const tooltip = document.querySelector<HTMLElement>("[data-map-tooltip]");
const tooltipPhoto = document.querySelector<HTMLImageElement>("[data-tooltip-photo]");
const tooltipName = document.querySelector<HTMLElement>("[data-tooltip-name]");
const tooltipLine = document.querySelector<HTMLElement>("[data-tooltip-line]");
const side = document.querySelector<HTMLElement>("[data-explorer-side]");
const closeButton = document.querySelector<HTMLButtonElement>("[data-explorer-close]");

// Photo + line for countries that have a guide, keyed by map id
const dataEl = document.querySelector<HTMLScriptElement>("[data-tooltip-data]");
const tooltipData: Record<string, TooltipInfo> = JSON.parse(dataEl?.textContent ?? "{}");

// Remember which marker opened the panel, to return focus on close
let lastTrigger: HTMLElement | SVGElement | null = null;

/* =============================================================
   HELPERS
   ============================================================= */

/** Find the country (path or marker) under an event target. */
function countryFrom(target: EventTarget | null): SVGElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest<SVGElement>("[data-id]");
}

/** Add/remove the "is-selected" highlight on a country's path + marker. */
function setSelected(id: string | null): void {
  map?.querySelectorAll(".is-selected").forEach((el) => el.classList.remove("is-selected"));
  if (!id) return;
  map?.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.classList.add("is-selected"));
}

/* =============================================================
   1. HOVER CARD
   ============================================================= */

function showTooltip(country: SVGElement, clientX: number, clientY: number): void {
  if (!tooltip || !tooltipName || !tooltipLine || !tooltipPhoto) return;

  const id = country.dataset.id ?? "";
  const info = tooltipData[id];

  // Fill in the card (only swap the image when the country changes)
  if (tooltip.dataset.current !== id) {
    tooltip.dataset.current = id;
    tooltipName.textContent = country.dataset.name ?? "";
    tooltipLine.textContent = info ? info.tagline : "No guide yet";
    if (info) {
      tooltipPhoto.src = info.image;
      tooltipPhoto.hidden = false;
    } else {
      tooltipPhoto.hidden = true;
    }
  }

  moveTooltip(clientX, clientY);
  tooltip.hidden = false;
}

/** Place the card above the cursor, kept inside the map box. */
function moveTooltip(clientX: number, clientY: number): void {
  const box = tooltip?.parentElement?.getBoundingClientRect();
  if (!tooltip || !box) return;

  const halfWidth = tooltip.offsetWidth / 2;
  const x = Math.min(Math.max(clientX - box.left, halfWidth), box.width - halfWidth);
  const y = clientY - box.top;

  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
}

function hideTooltip(): void {
  if (tooltip) tooltip.hidden = true;
}

map?.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return; // no hover on touch screens
  const country = countryFrom(event.target);
  if (country) showTooltip(country, event.clientX, event.clientY);
  else hideTooltip();
});
map?.addEventListener("pointerleave", hideTooltip);

/* =============================================================
   2. OPEN DETAILS (map slides left)
   ============================================================= */

function openCountry(id: string, name: string): void {
  if (!explorer || !side) return;

  // Show the matching panel, or the "no guide yet" panel
  const panels = side.querySelectorAll<HTMLElement>("[data-country-panel]");
  const hasGuide = id in tooltipData;
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.countryPanel !== (hasGuide ? id : "none");
  });
  if (!hasGuide) {
    const emptyName = side.querySelector<HTMLElement>("[data-empty-name]");
    if (emptyName) emptyName.textContent = name;
  }

  setSelected(id);
  hideTooltip();
  explorer.classList.add("is-open");

  // Move focus to the country name so screen readers announce it
  const visible = side.querySelector<HTMLElement>("[data-country-panel]:not([hidden])");
  visible?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });

  // On small screens the panel is under the map: scroll to it
  if (window.matchMedia("(max-width: 860px)").matches) {
    side.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Click on a country shape or marker
map?.addEventListener("click", (event) => {
  const country = countryFrom(event.target);
  if (!country) return;
  lastTrigger = country;
  openCountry(country.dataset.id ?? "", country.dataset.name ?? "");
});

// Enter / Space on a focused marker
map?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const country = countryFrom(event.target);
  if (!country) return;
  event.preventDefault();
  lastTrigger = country;
  openCountry(country.dataset.id ?? "", country.dataset.name ?? "");
});

// "Open the Cambodia guide" button in the "no guide yet" panel
side?.querySelectorAll<HTMLButtonElement>("[data-open-country]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.openCountry ?? "";
    const marker = map?.querySelector<SVGElement>(`.marker[data-id="${id}"]`);
    openCountry(id, marker?.dataset.name ?? "");
  });
});

/* =============================================================
   3. CLOSE (map slides back to the centre)
   ============================================================= */

function closeCountry(): void {
  if (!explorer?.classList.contains("is-open")) return;
  explorer.classList.remove("is-open");
  setSelected(null);
  lastTrigger?.focus?.({ preventScroll: true });
}

closeButton?.addEventListener("click", closeCountry);
document.addEventListener("keydown", (event) => {
  // Ignore Esc while the booking pop-up is open (it closes itself)
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeCountry();
});
