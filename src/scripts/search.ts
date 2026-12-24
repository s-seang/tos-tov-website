/* =============================================================
   SEARCH (filters the "Stay & eat" lists)
   Triggered by:
   1. Submitting the search bar in the hero
   2. Clicking "Hotels in …" on a featured card
   3. Opening /hotels?province=Kep (or /restaurants?…)
   On the Hotels page only the hotel list exists: searching for
   restaurants goes to the Restaurants page, and the other way round.
   ============================================================= */
import type { BookingKind } from "@/types";

/* ---------- Grab the elements we need ---------- */
const form = document.querySelector<HTMLFormElement>("[data-search-form]");
const section = document.querySelector<HTMLElement>("#stay-eat");
const status = document.querySelector<HTMLElement>("[data-filter-status]");
const statusText = document.querySelector<HTMLElement>("[data-filter-text]");
const clearButton = document.querySelector<HTMLButtonElement>("[data-filter-clear]");

/* ---------- Show only listings in one province ("" = all) ---------- */
function filterByProvince(province: string): void {
  const groups = document.querySelectorAll<HTMLElement>("[data-group]");

  groups.forEach((group) => {
    const rows = group.querySelectorAll<HTMLElement>("[data-province]");
    let visible = 0;

    rows.forEach((row) => {
      const match = province === "" || row.dataset.province === province;
      row.hidden = !match;
      if (match) visible++;
    });

    // Show the "nothing here" message when a list is empty
    const empty = group.querySelector<HTMLElement>("[data-empty]");
    if (empty) empty.hidden = visible > 0;
  });

  // Status line above the lists
  if (status && statusText) {
    status.hidden = province === "";
    statusText.textContent = `Showing places in ${province}.`;
  }
}

/* ---------- Scroll to the section and put the chosen list first ---------- */
function showResults(kind: BookingKind): void {
  // Move the chosen list (Hotels or Restaurants) to the top of the column
  const chosen = document.querySelector<HTMLElement>(`[data-group="${kind}"]`);
  const lists = chosen?.parentElement;
  const firstGroup = lists?.querySelector("[data-group]");
  if (chosen && firstGroup && chosen !== firstGroup) {
    lists?.insertBefore(chosen, firstGroup);
  }

  // Scroll to the section top so the "Showing places in …" line is visible
  section?.scrollIntoView({ block: "start" });
}

/* ---------- 1. Search bar submit ---------- */
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const province = String(data.get("province") ?? "");
  const kind = (data.get("kind") as BookingKind | null) ?? "stay";

  // This page has no list of that kind: go to the page that does
  if (!document.querySelector(`[data-group="${kind}"]`)) {
    const page = kind === "stay" ? "/hotels" : "/restaurants";
    location.href = province ? `${page}?province=${encodeURIComponent(province)}` : page;
    return;
  }

  filterByProvince(province);
  showResults(kind);
});

/* ---------- 2. "Hotels in …" buttons on the featured cards ---------- */
document.querySelectorAll<HTMLButtonElement>("[data-find-province]").forEach((button) => {
  button.addEventListener("click", () => {
    const province = button.dataset.findProvince ?? "";

    // No hotel list on this page (the home page): open the Hotels page for that province
    if (!document.querySelector('[data-group="stay"]')) {
      location.href = province ? `/hotels?province=${encodeURIComponent(province)}` : "/hotels";
      return;
    }

    // Keep the search bar in sync so the user sees what was searched
    const select = form?.querySelector<HTMLSelectElement>('select[name="province"]');
    if (select) select.value = province;

    filterByProvince(province);
    showResults("stay");
  });
});

/* ---------- 3. Province in the address ---------- */
const startProvince = new URLSearchParams(location.search).get("province");
if (startProvince && section) {
  const select = form?.querySelector<HTMLSelectElement>('select[name="province"]');
  if (select) select.value = startProvince;
  filterByProvince(startProvince);
}

/* ---------- "Show all of Cambodia" ---------- */
clearButton?.addEventListener("click", () => {
  const select = form?.querySelector<HTMLSelectElement>('select[name="province"]');
  if (select) select.value = "";
  filterByProvince("");
});
