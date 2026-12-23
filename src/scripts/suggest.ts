/* =============================================================
   SUGGESTED FOR YOU (components/SuggestedForYou.astro)
   - Picks the countries for the visitor's current month (the
     HTML was picked for the month the site was built), puts
     them in order after Cambodia and updates the season text.
   - "See on the map" scrolls up to the map; the country itself
     is opened by scripts/world (it handles [data-open-country]).
   ============================================================= */
import { MONTHS, pickCountries, seasonName, windowFor, type SeasonWindow } from "@/lib/seasons";

const section = document.querySelector<HTMLElement>("[data-suggest]");

if (section) {
  const month = new Date().getMonth() + 1;

  const blocks = [...section.querySelectorAll<HTMLElement>("[data-suggest-country]")].map((el) => ({
    el,
    seasons: JSON.parse(el.dataset.seasons ?? "[]") as SeasonWindow[],
    always: el.hasAttribute("data-always"),
  }));

  /* ---------- Which countries, in which order ---------- */
  const picks = pickCountries(blocks.filter((b) => !b.always), month);
  blocks.forEach((block) => {
    const rank = block.always ? 0 : picks.indexOf(block) + 1;
    block.el.hidden = rank === 0 && !block.always;
    block.el.style.order = String(rank);

    /* ---------- Season label + "why now" text ---------- */
    const season = windowFor(block.seasons, month);
    if (!season) return;
    block.el.querySelectorAll("[data-season-tag]").forEach((tag) => (tag.textContent = season.tag));
    const why = block.el.querySelector("[data-season-why]");
    if (why) why.textContent = season.why;
  });

  /* ---------- Intro text ---------- */
  const when = section.querySelector("[data-suggest-when]");
  if (when) when.textContent = `${MONTHS[month - 1]} · ${seasonName(month)} picks`;
  const seasonText = section.querySelector("[data-suggest-season]");
  if (seasonText) seasonText.textContent = seasonName(month);

  // Rows that were hidden had no size: let the carousels recheck their arrows
  document.dispatchEvent(new Event("suggest:change"));

  /* ---------- "See on the map" ---------- */
  section.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-suggest-map]")) return;
    document.querySelector("[data-explorer]")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
