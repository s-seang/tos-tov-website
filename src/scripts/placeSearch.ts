/* =============================================================
   PLACE SEARCH (Search page)
   Shows only the result cards that match the text box, the
   country menu and the kind buttons. The choices are kept in
   the address (?q=…&country=…&kind=…) so a search can be shared.
   ============================================================= */
const q = document.querySelector<HTMLInputElement>("[data-finder-q]");
const country = document.querySelector<HTMLSelectElement>("[data-finder-country]");
const kindButtons = document.querySelectorAll<HTMLButtonElement>("[data-finder-kind]");
const results = document.querySelectorAll<HTMLElement>("[data-result]");
const count = document.querySelector<HTMLElement>("[data-finder-count]");
const empty = document.querySelector<HTMLElement>("[data-finder-empty]");

let kind = "";

function apply(): void {
  // Every word typed must appear somewhere in the card's text
  const words = (q?.value ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const c = country?.value ?? "";
  let shown = 0;

  results.forEach((card) => {
    const match =
      (!c || card.dataset.country === c) &&
      (!kind || card.dataset.kind === kind) &&
      words.every((w) => (card.dataset.text ?? "").includes(w));
    card.hidden = !match;
    if (match) shown++;
  });

  if (count) count.textContent = `${shown} ${shown === 1 ? "place" : "places"}`;
  if (empty) empty.hidden = shown > 0;

  // Keep the search in the address bar (no page reload)
  const params = new URLSearchParams();
  if (q?.value) params.set("q", q.value);
  if (c) params.set("country", c);
  if (kind) params.set("kind", kind);
  history.replaceState(null, "", params.size ? `?${params}` : location.pathname);
}

function setKind(value: string): void {
  kind = value;
  kindButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.finderKind === value)));
}

q?.addEventListener("input", apply);
country?.addEventListener("change", apply);
kindButtons.forEach((b) =>
  b.addEventListener("click", () => {
    setKind(b.dataset.finderKind ?? "");
    apply();
  }),
);

// Start from the address (?q=…&country=…&kind=…), e.g. a shared link
const start = new URLSearchParams(location.search);
if (q) q.value = start.get("q") ?? "";
if (country) country.value = start.get("country") ?? "";
setKind(start.get("kind") ?? "");
apply();
