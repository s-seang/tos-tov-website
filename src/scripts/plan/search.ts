/* =============================================================
   TRIP PLANNER — ALTERNATIVES ("Change this place")
   Ranks other places to swap in, using:
   - the traveller's answers (same score as the planner)
   - how much the place is like the one being replaced
   - what they type: a name, a town, or a wish in plain words,
     e.g. "a quieter beach", "cheaper food", "closer waterfall".
     Words are matched to interests and simple wishes (quiet,
     cheap, near, famous...); nothing is sent anywhere.
   Every result says why it was suggested.
   ============================================================= */
import type { PoolSpot, PoolStop, TripPool } from "@/lib/trip";
import type { Interest } from "@/data/trips";
import { areasFor, haversine, inArea, scoreStop, type Answers } from "./model";

import { parseQuery, type Query } from "./words";

export { parseQuery, type Query };

const INTEREST_LABEL: Record<Interest, string> = {
  nature: "nature",
  beaches: "beaches",
  adventure: "adventure",
  culture: "culture",
  history: "history",
  shopping: "shopping",
  nightlife: "nightlife",
  food: "food",
  local: "local life",
  relaxation: "relaxing",
};

export interface Ranked<T> {
  item: T;
  score: number;
  reasons: string[];
  /** km from the place being replaced (or from the town), straight line. */
  km?: number;
}

const textOf = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ").toLowerCase();

/* =============================================================
   PLACES TO VISIT
   ============================================================= */
export function rankStops(pool: TripPool, a: Answers, exclude: string[], target: PoolStop | null, q: Query): Ranked<PoolStop>[] {
  const asked = q.text.length > 0;
  return pool.stops
    .filter((s) => !exclude.includes(s.id))
    .map((s) => {
      const reasons: string[] = [];
      let score = scoreStop(s, a, pool);
      const mine = s.interests.filter((i) => a.interests.includes(i));
      if (mine.length) reasons.push(`Fits your interests: ${mine.map((i) => INTEREST_LABEL[i]).join(", ")}`);

      let km: number | undefined;
      if (target) {
        km = Math.round(haversine(target.at, s.at));
        const shared = s.interests.filter((i) => target.interests.includes(i));
        score += shared.length * 1.5;
        if (s.base === target.base) {
          score += 2;
          reasons.push(`Also in ${s.base}: no change to your route`);
        }
        score -= km / 150;
      }

      // What they asked for
      let hits = 0;
      for (const i of q.interests)
        if (s.interests.includes(i)) {
          score += 4;
          hits++;
          reasons.push(`Good for ${INTEREST_LABEL[i]}`);
        }
      if (q.quiet && s.kind === "gem") {
        score += 4;
        hits++;
        reasons.push("A quieter, lesser-known place");
      }
      if (q.famous && s.kind === "icon") {
        score += 3;
        hits++;
        reasons.push("A famous sight");
      }
      if (q.cheap) {
        if (s.fee?.usd === 0) {
          score += 4;
          hits++;
          reasons.push("Free entry (official)");
        } else if (s.fee?.usd !== undefined && s.fee.usd <= 10) {
          score += 3;
          hits++;
          reasons.push(`Entry ${s.fee.price} (official)`);
        }
      }
      if (q.near && km !== undefined) {
        score -= km / 40;
        if (km < 60) {
          hits++;
          reasons.push(`Only ≈ ${km} km away`);
        }
      }
      if (q.city && s.setting === "city") (score += 2), hits++;
      if (q.countryside && s.setting === "region") (score += 2), hits++;
      const hay = textOf(s.name, s.base, s.area, s.summary);
      for (const w of q.words)
        if (hay.includes(w)) {
          score += 5;
          hits++;
          if (!reasons.some((r) => r.startsWith("Matches"))) reasons.push(`Matches “${w}”`);
        }
      if (asked && !hits) score -= 6; // didn't match the request: keep, but lower
      return { item: s, score, reasons: reasons.slice(0, 3), km };
    })
    .sort((x, y) => y.score - x.score);
}

/* =============================================================
   RESTAURANTS, CAFÉS AND STAYS
   ============================================================= */
const priceRank = (s: PoolSpot) => {
  const p = s.explore?.price;
  return p === "free" ? 0 : p === "$" ? 1 : p === "$$" ? 2 : p === "$$$" ? 3 : undefined;
};

export function rankSpots(pool: TripPool, kind: "eat" | "stay", base: string, current: PoolSpot | null, q: Query): Ranked<PoolSpot>[] {
  const asked = q.text.length > 0;
  const areas = areasFor(base, pool);
  const list = kind === "eat" ? pool.eat : pool.stay;
  return list
    .filter((s) => s.name !== current?.name)
    .map((s) => {
      const reasons: string[] = [];
      let score = 0;
      let hits = 0;
      if (inArea(s, areas)) {
        score += 6;
        reasons.push(`In ${base}`);
      } else if (/^all over/i.test(s.area)) {
        score += 3;
        reasons.push("Found all over the country");
      } else reasons.push(`In ${s.area}, not on this day's route`);
      if (s.explore) {
        score += 1;
        reasons.push("Checked hours and prices");
      }
      if (q.cheap) {
        const r = priceRank(s);
        if (r !== undefined && r <= 1) {
          score += 4;
          hits++;
          reasons.push("Lower price band");
        } else if (r === undefined && !s.explore) score -= 0.5; // can't tell
      }
      if (q.quiet && /quiet|calm|small|village|local/i.test(s.detail)) (score += 3), hits++;
      if (q.interests.includes("local") && /market|street|local|stall/i.test(s.name + s.detail)) {
        score += 3;
        hits++;
        reasons.push("Local favourite");
      }
      const hay = textOf(s.name, s.area, s.detail, s.explore?.type === "restaurant" || s.explore?.type === "cafe" ? s.explore.cuisine : "");
      if (/caf[eé]|coffee/.test(q.text) && (s.explore?.type === "cafe" || /café|cafe|coffee/i.test(hay))) (score += 4), hits++;
      for (const w of q.words)
        if (hay.includes(w)) {
          score += 5;
          hits++;
          if (!reasons.some((r) => r.startsWith("Matches"))) reasons.push(`Matches “${w}”`);
        }
      if (asked && !hits) score -= 6;
      return { item: s, score, reasons: reasons.slice(0, 3) };
    })
    .sort((x, y) => y.score - x.score);
}
