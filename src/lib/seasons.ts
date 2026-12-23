/* =============================================================
   SEASONS: which countries to suggest this month
   Shared by the "Suggested for You" section at build time and
   by src/scripts/suggest.ts in the browser (so the picks follow
   the visitor's month, not the month the site was built).
   Kept apart from the data so the browser script stays small.
   ============================================================= */

export interface SeasonWindow {
  /** 1 = January … 12 = December. */
  months: number[];
  /** 3 = the best time of year, 1 = good but not the best. */
  score: 1 | 2 | 3;
  /** Small label on the cards, e.g. "Best for winter". */
  tag: string;
  /** Why the country is a good idea in these months. */
  why: string;
}

/** How many countries to show after Cambodia. */
export const SUGGESTED_COUNT = 5;

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const windowFor = (seasons: SeasonWindow[], month: number): SeasonWindow | undefined =>
  seasons.find((season) => season.months.includes(month));

/** The countries to show this month, best first (score, then list order). */
export function pickCountries<T extends { seasons: SeasonWindow[] }>(list: T[], month: number): T[] {
  return list
    .map((country, index) => ({ country, index, season: windowFor(country.seasons, month) }))
    .filter((entry): entry is { country: T; index: number; season: SeasonWindow } => !!entry.season)
    .sort((a, b) => b.season.score - a.season.score || a.index - b.index)
    .slice(0, SUGGESTED_COUNT)
    .map((entry) => entry.country);
}

/** Season name in the northern hemisphere, e.g. "winter" in December. */
export function seasonName(month: number): string {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "autumn";
}
