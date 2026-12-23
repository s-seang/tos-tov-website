/* =============================================================
   TRIP PLANNER — OPENING HOURS FROM GOOGLE MAPS
   Fills every [data-g-hours] / [data-g-contact] in the plan with
   Google's weekly hours, open-now state, phone and website
   (via /api/place). If Google Maps isn't set up, the links stay.
   ============================================================= */
interface PlaceInfo {
  name: string;
  address: string;
  hours: string[] | null;
  openNow: boolean | null;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
}

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const KEY = "tostov-gplaces";
const memo: Record<string, PlaceInfo | null> = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
const pending = new Map<string, Promise<PlaceInfo | null | undefined>>();
let offline = false;

function lookup(q: string): Promise<PlaceInfo | null | undefined> {
  if (q in memo) return Promise.resolve(memo[q]);
  if (offline) return Promise.resolve(undefined);
  let p = pending.get(q);
  if (!p) {
    p = fetch(`/api/place?q=${encodeURIComponent(q)}`)
      .then(async (r) => {
        const d = (await r.json().catch(() => ({}))) as { place?: PlaceInfo | null };
        if (r.status === 503) offline = true; // no key: keep the links, stop asking
        if (!r.ok) return undefined;
        memo[q] = d.place ?? null;
        sessionStorage.setItem(KEY, JSON.stringify(memo));
        return memo[q];
      })
      .catch(() => undefined);
    pending.set(q, p);
  }
  return p;
}

const credit = (p: PlaceInfo) =>
  `<span class="gsrc">From ${p.mapsUrl ? `<a href="${esc(p.mapsUrl)}" target="_blank" rel="noopener">Google Maps ↗</a>` : "Google Maps"}</span>`;

function hoursHtml(p: PlaceInfo): string {
  if (!p.hours) return `No set opening hours on Google Maps (open access or varies). ${credit(p)}`;
  // Google lists Monday first; JS counts Sunday as 0
  const today = (new Date().getDay() + 6) % 7;
  const state = p.openNow === null ? "" : `<span class="gnow gnow--${p.openNow ? "open" : "closed"}">${p.openNow ? "Open now" : "Closed now"}</span>`;
  return `${state}<ul class="ghours">${p.hours
    .map((l, i) => {
      const [d, ...rest] = l.split(": ");
      return `<li${i === today ? ' class="is-today"' : ""}><span>${esc(d.slice(0, 3))}</span><span>${esc(rest.join(": "))}</span></li>`;
    })
    .join("")}</ul>${credit(p)}`;
}

function contactHtml(p: PlaceInfo, fallback: string): string {
  const parts = [
    p.phone ? `<a href="tel:${esc(p.phone.replace(/\s/g, ""))}">${esc(p.phone)}</a>` : "",
    p.website ? `<a href="${esc(p.website)}" target="_blank" rel="noopener">Website ↗</a>` : "",
  ].filter(Boolean);
  return parts.length ? `${parts.join(" · ")} ${credit(p)}` : fallback;
}

export function fillFromGoogle(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>("[data-g-hours]:not([data-g-done]), [data-g-contact]:not([data-g-done])").forEach((el) => {
    el.dataset.gDone = "1";
    const q = el.dataset.gHours ?? el.dataset.gContact!;
    void lookup(q).then((p) => {
      if (!p || !el.isConnected) return;
      el.innerHTML = el.dataset.gHours !== undefined ? hoursHtml(p) : contactHtml(p, el.innerHTML);
      // The place now shows real hours: drop the "unverified" tag on its timing line
      if (el.dataset.gHours !== undefined && p.hours) {
        el.closest(".stop")?.querySelectorAll(".check").forEach((c) => {
          if (c.textContent?.startsWith("Opening hours unverified")) {
            c.className = "check check--ok";
            c.textContent = "Opening hours from Google Maps: see below";
          }
        });
      }
    });
  });
}
