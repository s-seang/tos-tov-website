/* =============================================================
   TYPES
   Shared shapes for all the content on the site.
   If you add a new field to a place or a stay, add it here first.
   ============================================================= */

/** A destination shown in the featured cards or the "More places" carousel. */
export interface Place {
  id: string;
  name: string;
  /** Province or city the place is in — also used to pre-fill the booking form. */
  province: string;
  summary: string;
  image: string;
  imageAlt: string;
}

/** A country with a travel guide on the world map (hero). */
export interface Country {
  /** ISO 3166 numeric code, as used by the map data (e.g. "116" = Cambodia). */
  id: string;
  /** [longitude, latitude] of the dot drawn on the map (usually the main sight). */
  marker: [number, number];
  name: string;
  image: string;
  imageAlt: string;
  /** One short line shown in the hover card. */
  tagline: string;
  summary: string;
  capital: string;
  language: string;
  currency: string;
  bestTime: string;
  /** Top places, shown as a short list in the details panel. */
  highlights: string[];
}

/** What a booking is for: a hotel room ("stay") or a restaurant table ("eat"). */
export type BookingKind = "stay" | "eat";

/** A hotel, guesthouse, or restaurant that can be booked. */
export interface Listing {
  id: string;
  kind: BookingKind;
  name: string;
  province: string;
  /** Short line under the name, e.g. "Riverside guesthouse". */
  detail: string;
  /** Display price, e.g. "from $38 / night". */
  price: string;
}

/** A photo credit (all photos come from Wikimedia Commons). */
export interface PhotoCredit {
  image: string;
  author: string;
  license: string;
  source: string;
}

/** One social link in the video/CTA block. */
export interface SocialLink {
  label: string;
  handle: string;
  href: string;
  icon: "youtube" | "instagram" | "facebook";
}
