/* =============================================================
   HERO BACKGROUND
   Swaps the hero photo to the selected country's photo with a
   fade + zoom-out, and back to Angkor Wat on close.
   Markup + animation CSS: components/Hero.astro
   ============================================================= */
import { countryData } from "./data";

const backdrop = document.querySelector<HTMLImageElement>("[data-hero-backdrop]");

/** Fade + zoom the hero background to a country's photo. */
export function showBackdrop(id: string): void {
  const info = countryData[id];
  if (!backdrop) return;
  if (!info) {
    hideBackdrop(); // no guide = keep Angkor Wat
    return;
  }
  const img = backdrop;

  // 1. Jump back to the start state (transparent + zoomed in) with no animation,
  //    so switching countries always replays the zoom-out from the beginning.
  img.style.transition = "none";
  img.classList.remove("is-visible");
  img.hidden = false;
  void img.offsetWidth; // apply the start state now
  img.style.transition = "";

  // 2. Animate in once the photo is ready
  const reveal = () => requestAnimationFrame(() => img.classList.add("is-visible"));
  if (img.getAttribute("src") === info.backdrop && img.complete) {
    reveal(); // same photo already loaded (e.g. same country clicked again)
  } else {
    // Decode the (large) photo in the background first, so the zoom running at
    // the same time doesn't hitch; fall back to load for older browsers
    img.src = info.backdrop;
    if (typeof img.decode === "function") img.decode().then(reveal, reveal);
    else img.onload = reveal;
  }
}

/** Fade back to the default Angkor Wat photo. */
export function hideBackdrop(): void {
  backdrop?.classList.remove("is-visible");
}
