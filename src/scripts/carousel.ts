/* =============================================================
   CAROUSELS ("More places", "Hidden gems" in country guides)
   Each [data-carousel] section has its own track + arrows. The
   arrow buttons scroll the track by roughly one screen.
   Swiping and trackpad scrolling work without any code thanks
   to CSS scroll-snap.
   ============================================================= */

document.querySelectorAll<HTMLElement>("[data-carousel]").forEach((root) => {
  const track = root.querySelector<HTMLElement>("[data-carousel-track]");
  const prev = root.querySelector<HTMLButtonElement>("[data-carousel-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-carousel-next]");
  if (!track || !prev || !next) return;

  /* ---------- Scroll by 80% of the visible width ---------- */
  const scrollTrack = (direction: 1 | -1) =>
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });

  /* ---------- Disable an arrow when there's nothing more that way ---------- */
  const updateArrows = () => {
    const maxScroll = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll;
  };

  prev.addEventListener("click", () => scrollTrack(-1));
  next.addEventListener("click", () => scrollTrack(1));
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  // A hidden guide has no size; recheck when a guide is shown (scripts/guide.ts)
  document.addEventListener("guide:change", updateArrows);
  // …and when "Suggested for You" shows this month's countries (scripts/suggest.ts)
  document.addEventListener("suggest:change", updateArrows);
  updateArrows();
});
