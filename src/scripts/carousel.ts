/* =============================================================
   CAROUSEL ("More places")
   The arrow buttons scroll the track by roughly one screen.
   Swiping and trackpad scrolling work without any code thanks
   to CSS scroll-snap.
   ============================================================= */

const track = document.querySelector<HTMLElement>("[data-carousel-track]");
const prev = document.querySelector<HTMLButtonElement>("[data-carousel-prev]");
const next = document.querySelector<HTMLButtonElement>("[data-carousel-next]");

/* ---------- Scroll by 80% of the visible width ---------- */
function scrollTrack(direction: 1 | -1): void {
  if (!track) return;
  track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
}

/* ---------- Disable an arrow when there's nothing more that way ---------- */
function updateArrows(): void {
  if (!track || !prev || !next) return;
  const maxScroll = track.scrollWidth - track.clientWidth - 2;
  prev.disabled = track.scrollLeft <= 2;
  next.disabled = track.scrollLeft >= maxScroll;
}

prev?.addEventListener("click", () => scrollTrack(-1));
next?.addEventListener("click", () => scrollTrack(1));
track?.addEventListener("scroll", updateArrows, { passive: true });
window.addEventListener("resize", updateArrows);
updateArrows();
