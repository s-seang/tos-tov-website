/* =============================================================
   EXPLORE THE WORLD (components/explore/ExploreWorld.astro)
   - Category chips + dropdowns filter the cards (they read the
     data-* attributes on each card).
   - The city list only offers cities in the chosen country.
   - Shows 8 cards at first, then "Show more".
   - Hover preview: with a mouse, resting on a card with a video
     loads a muted YouTube preview after a short pause, and
     removes it when the mouse leaves (nothing loads otherwise).
   ============================================================= */

const root = document.querySelector<HTMLElement>("[data-explore]");

if (root) {
  const PAGE = 8;
  let limit = PAGE;

  const cards = [...root.querySelectorAll<HTMLElement>("[data-explore-card]")];
  const chips = [...root.querySelectorAll<HTMLButtonElement>("[data-explore-chip]")];
  const select = (name: string) => root.querySelector<HTMLSelectElement>(`[data-explore-select="${name}"]`)!;
  const country = select("country");
  const area = select("area");
  const price = select("price");
  const category = select("category");
  const count = root.querySelector<HTMLElement>("[data-explore-count]")!;
  const empty = root.querySelector<HTMLElement>("[data-explore-empty]")!;
  const more = root.querySelector<HTMLButtonElement>("[data-explore-more]")!;
  const reset = root.querySelector<HTMLButtonElement>("[data-explore-reset]")!;

  const activeChip = () => chips.find((c) => c.getAttribute("aria-pressed") === "true")?.dataset.exploreChip ?? "all";

  /* ---------- Apply all filters ---------- */
  function render(): void {
    const chip = activeChip();
    const matches = cards.filter((card) => {
      const d = card.dataset;
      return (
        (chip === "all" || (d.filters ?? "").split(" ").includes(chip)) &&
        (!country.value || d.country === country.value) &&
        (!area.value || d.area === area.value) &&
        (!price.value || d.price === price.value) &&
        (!category.value || d.category === category.value)
      );
    });

    cards.forEach((card) => (card.hidden = true));
    matches.forEach((card, i) => (card.hidden = i >= limit));

    count.textContent = `${matches.length} ${matches.length === 1 ? "place" : "places"}`;
    empty.hidden = matches.length > 0;
    more.hidden = matches.length <= limit;
    reset.hidden = chip === "all" && !country.value && !area.value && !price.value && !category.value;
  }

  /* ---------- City list follows the country ---------- */
  function syncAreas(): void {
    [...area.options].forEach((option) => {
      if (!option.value) return;
      option.hidden = !!country.value && option.dataset.country !== country.value;
    });
    if (area.selectedOptions[0]?.hidden) area.value = "";
  }

  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      limit = PAGE;
      render();
    }),
  );
  [country, area, price, category].forEach((el) =>
    el.addEventListener("change", () => {
      if (el === country) syncAreas();
      limit = PAGE;
      render();
    }),
  );
  more.addEventListener("click", () => {
    limit += PAGE;
    render();
  });
  reset.addEventListener("click", () => {
    chips.forEach((c, i) => c.setAttribute("aria-pressed", String(i === 0)));
    [country, area, price, category].forEach((el) => (el.value = ""));
    syncAreas();
    limit = PAGE;
    render();
  });

  render();

  /* ---------- Hover video previews (mouse only, motion allowed) ---------- */
  const canPreview =
    matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canPreview) {
    root.querySelectorAll<HTMLElement>("[data-preview]").forEach((media) => {
      const id = media.dataset.preview;
      if (!id) return;
      const card = media.closest("a")!;
      let timer = 0;

      card.addEventListener("pointerenter", () => {
        timer = window.setTimeout(() => {
          const frame = document.createElement("iframe");
          frame.src =
            `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}` +
            `&playsinline=1&modestbranding=1&rel=0&start=20`;
          frame.title = "";
          frame.tabIndex = -1;
          frame.setAttribute("aria-hidden", "true");
          frame.allow = "autoplay; encrypted-media";
          // Fade in once YouTube has had a moment to start playing
          frame.addEventListener("load", () => window.setTimeout(() => frame.classList.add("is-playing"), 700));
          media.append(frame);
        }, 450);
      });
      card.addEventListener("pointerleave", () => {
        window.clearTimeout(timer);
        media.querySelector("iframe")?.remove();
      });
    });
  }
}
