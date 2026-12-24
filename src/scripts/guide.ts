/* =============================================================
   COUNTRY GUIDE SWITCH
   The page has one guide block per country with a full guide
   ([data-guide="<map id>"]); Cambodia ("116") is the default.
   showGuide(id) shows that country's block, or Cambodia's if the
   country has no full guide yet. Fires "guide:change" so the
   carousels can recheck their arrows.
   ============================================================= */
import { alreadyShown } from "@/lib/samePlace";

const DEFAULT_GUIDE = "116"; // Cambodia
const blocks = document.querySelectorAll<HTMLElement>("[data-guide]");
let current = DEFAULT_GUIDE;

/** Scroll to a place's card (photo + video) in the visible guide and
    briefly highlight it. Returns false if the guide has no such place. */
export function goToPlace(name: string): boolean {
  // The open guide first, then anywhere on the page (the home page shows
  // each place once, so its card may be in "Suggested for You").
  // Copies made for looping rows (autoplay.ts) are skipped.
  const block = document.querySelector<HTMLElement>(`[data-guide="${current}"]`);
  const inBlock = [...(block?.querySelectorAll<HTMLElement>("[data-place-names]") ?? [])];
  const onPage = [...document.querySelectorAll<HTMLElement>("[data-place-names]:not([data-autoplay-copy] *, [data-autoplay-copy])")];
  const names = (el: HTMLElement) => (el.dataset.placeNames ?? "").split("|");
  const target =
    inBlock.find((el) => names(el).includes(name)) ??
    onPage.find((el) => names(el).includes(name)) ??
    onPage.find((el) => alreadyShown(name, names(el)));
  if (!target) return false;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // block: centre it on screen; inline: also scrolls a sideways carousel to it
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center", inline: "center" });

  target.classList.remove("is-flash");
  void target.offsetWidth; // restart the highlight if clicked twice
  target.classList.add("is-flash");
  window.setTimeout(() => target.classList.remove("is-flash"), 2200);
  return true;
}

/** Show the guide for a country (falls back to Cambodia). */
export function showGuide(id: string | null): void {
  const target = id && document.querySelector(`[data-guide="${id}"]`) ? id : DEFAULT_GUIDE;
  if (target === current) return;
  current = target;
  blocks.forEach((block) => (block.hidden = block.dataset.guide !== target));
  document.dispatchEvent(new CustomEvent("guide:change", { detail: { id: target } }));
}
