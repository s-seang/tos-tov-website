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
  /** Large photo that fills the hero background when the country is clicked. */
  backdrop: string;
  /** One short line shown in the hover card. */
  tagline: string;
  summary: string;
  capital: string;
  language: string;
  currency: string;
  bestTime: string;
  /** Places drawn as dots when the map zooms in on the country. */
  places: CountryPlace[];
}

/** One place on a zoomed-in country. */
export interface CountryPlace {
  name: string;
  /** "icon" = famous sight, "gem" = hidden gem (dot colour). */
  kind: "icon" | "gem";
  /** Photo shown when the place is hovered or tapped. Leave out = name only. */
  image?: string;
  /** [longitude, latitude] */
  at: [number, number];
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
