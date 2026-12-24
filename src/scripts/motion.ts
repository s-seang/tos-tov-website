/* =============================================================
   MOTION: SECTION REVEAL (shared by every page that loads it)
   Every [data-reveal] section fades and slides up once, the first
   time it scrolls into view. The look lives in src/styles/motion.css;
   this file only says when.
   - No library: the browser's IntersectionObserver.
   - Reduced motion: nothing is hidden or moved.
   - Without JavaScript (or if this fails) nothing is hidden either:
     a section only starts hidden once this script marks it ready.
   ============================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sections = document.querySelectorAll<HTMLElement>("[data-reveal]");

if (!reduceMotion && "IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target); // once only
      });
    },
    // Start as soon as the section top passes the bottom tenth of the
    // screen (works for sections of any height, even very tall ones)
    { threshold: 0, rootMargin: "0px 0px -10% 0px" },
  );

  sections.forEach((section) => {
    section.classList.add("reveal-ready");
    observer.observe(section);
  });
}

export {}; // a module: its names stay private to this file
