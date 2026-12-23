/* =============================================================
   TRIP PLANNER — READING PLAIN WORDS
   Turns what a traveller types ("a quieter beach", "cheaper
   food", "temples and wildlife") into interests and simple
   wishes. Used by the "Change this place" search, the "Other"
   answers and "Refine these plans". Nothing is sent anywhere.
   ============================================================= */
import type { Interest } from "@/data/trips";

/* ---------- Reading what the traveller typed ---------- */
const WORDS: [RegExp, Interest][] = [
  [/beach|sea|island|coast|swim|sand|snorkel|dive/, "beaches"],
  [/nature|waterfall|forest|jungle|mountain|lake|park|wildlife|river|valley|canyon|desert/, "nature"],
  [/adventure|hike|hiking|trek|kayak|climb|cycle|bike|motorbike|zipline/, "adventure"],
  [/culture|temple|pagoda|church|art|craft|palace|show|circus|tradition/, "culture"],
  [/history|historic|ancient|ruin|museum|war|heritage|old/, "history"],
  [/shop|shopping|market|boutique|souvenir|mall/, "shopping"],
  [/night|bar|club|party|drink|cocktail|live music/, "nightlife"],
  [/food|eat|street food|dish|restaurant|lunch|dinner|seafood|crab|noodle/, "food"],
  [/local|village|authentic|community|homestay|people/, "local"],
  [/relax|calm|peace|spa|slow|rest|chill/, "relaxation"],
];

export interface Query {
  text: string;
  interests: Interest[];
  quiet: boolean;
  cheap: boolean;
  near: boolean;
  famous: boolean;
  city: boolean;
  countryside: boolean;
  /** Words that may be a name or a town. */
  words: string[];
}

const STOP = new Set(["a", "an", "the", "me", "find", "i", "want", "more", "less", "with", "and", "or", "some", "place", "places", "somewhere", "to", "in", "of", "for", "something", "please", "like", "show", "would"]);

export function parseQuery(text: string): Query {
  const t = text.toLowerCase().trim();
  return {
    text: t,
    interests: WORDS.filter(([re]) => re.test(t)).map(([, i]) => i),
    quiet: /quiet|calm|peaceful|crowd|hidden|secret|less touristy|off the beaten/.test(t),
    cheap: /cheap|afford|budget|free|inexpensive|low cost|save money/.test(t),
    near: /near|close|short drive|less travel|nearby/.test(t),
    famous: /famous|iconic|popular|must.?see|best.known|classic/.test(t),
    city: /\bcity|\bcities|\btown|urban/.test(t),
    countryside: /countryside|rural|province|outdoors?/.test(t),
    words: t.split(/[^\p{L}\p{N}']+/u).filter((w) => w.length > 2 && !STOP.has(w)),
  };
}

