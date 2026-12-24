/* =============================================================
   RESERVATION PAGE (/plan/<country>/reserve)
   Rebuilds the plan chosen in the trip planner (saved in
   sessionStorage by book.ts) and runs the booking steps in
   "reserve" mode. Back from card payment, book.ts shows the
   confirmation here (it reads ?booking=… / ?order=… itself).
   ============================================================= */
import type { TripPool } from "@/lib/trip";
import { buildOption } from "./model";
import { initBooking, planKey, type BookContext, type SavedPlan } from "./book";

const root = document.querySelector<HTMLElement>("[data-reserve]");
const poolEl = document.querySelector<HTMLScriptElement>("[data-trip-pool]");

if (root && poolEl) {
  const pool: TripPool = JSON.parse(poolEl.textContent ?? "{}");
  const section = root.querySelector<HTMLElement>("[data-book]")!;
  const empty = root.querySelector<HTMLElement>("[data-reserve-empty]")!;

  let context: BookContext | null = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(planKey(pool.slug)) ?? "null") as SavedPlan | null;
    if (saved?.plan?.stopIds?.length) {
      context = { pool, answers: saved.answers, option: buildOption(saved.plan, saved.answers, pool) };
    }
  } catch {
    context = null;
  }

  // Back from payment: the confirmation must show even if the plan is gone
  const returning = /[?&](booking|order)=/.test(location.search);

  if (context || returning) {
    section.hidden = false;
    const label = root.querySelector<HTMLElement>("[data-reserve-plan]");
    if (label && context) label.textContent = `Your plan: ${context.option.title}, ${context.option.days.length} days`;
    initBooking(root, pool.slug, () => context, "reserve");
  } else {
    empty.hidden = false;
  }
}

export {}; // a module: its names stay private to this file
