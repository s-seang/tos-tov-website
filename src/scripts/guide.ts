/* =============================================================
   COUNTRY GUIDE SWITCH
   The page has one guide block per country with a full guide
   ([data-guide="<map id>"]); Cambodia ("116") is the default.
   showGuide(id) shows that country's block, or Cambodia's if the
   country has no full guide yet. Fires "guide:change" so the
   carousels can recheck their arrows.
   ============================================================= */
const DEFAULT_GUIDE = "116"; // Cambodia
const blocks = document.querySelectorAll<HTMLElement>("[data-guide]");
let current = DEFAULT_GUIDE;

/** Scroll to a place's card (photo + video) in the visible guide and
    briefly highlight it. Returns false if the guide has no such place. */
export function goToPlace(name: string): boolean {
  const block = document.querySelector<HTMLElement>(`[data-guide="${current}"]`);
  const target = [...(block?.querySelectorAll<HTMLElement>("[data-place-names]") ?? [])].find((el) =>
    (el.dataset.placeNames ?? "").split("|").includes(name),
  );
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
