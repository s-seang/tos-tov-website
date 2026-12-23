/* =============================================================
   CAMBODIA DETAIL MAP (names for the zoomed-in map)
   Shapes (provinces, rivers, Tonlé Sap) come from
   src/data/geo/cambodia.json (Natural Earth, public domain,
   made with tools/extract-detail.mjs). The names below are
   written by hand: the source uses old romanised spellings.
   Note: the source predates 2013, so Tbong Khmum is still part
   of Kampong Cham.
   ============================================================= */
import type { DetailMap } from "@/types";

export const cambodiaDetail: DetailMap = {
  countryId: "116",
  file: "cambodia",
  // Neighbours drawn in high detail too, so borders line up
  neighbours: ["764", "418", "704"],

  /** Source name (Natural Earth) → English name shown on the map */
  provinceNames: {
    "Rôtânôkiri": "Ratanakiri",
    "Môndól Kiri": "Mondulkiri",
    "Krâchéh": "Kratie",
    "Kâmpóng Cham": "Kampong Cham",
    "Svay Rieng": "Svay Rieng",
    "Prey Vêng": "Prey Veng",
    "Kândal": "Kandal",
    "Takêv": "Takeo",
    "Kâmpôt": "Kampot",
    "Otdar Mean Chey": "Oddar Meanchey",
    "Preah Vihéar": "Preah Vihear",
    "Siemréab": "Siem Reap",
    "Bântéay Méanchey": "Banteay Meanchey",
    "Kaôh Kong": "Koh Kong",
    "Pouthisat": "Pursat",
    "Batdâmbâng": "Battambang",
    "Krong Pailin": "Pailin",
    "Stœng Trêng": "Stung Treng",
    "Krong Preah Sihanouk": "Preah Sihanouk",
    "Kep": "Kep",
    "Kâmpóng Chhnang": "Kampong Chhnang",
    "Kâmpóng Thum": "Kampong Thom",
    "Kâmpóng Spœ": "Kampong Speu",
    "Phnom Penh": "Phnom Penh",
  },
  /** Small provinces whose name would not fit inside them */
  hideProvinceLabels: ["Phnom Penh", "Kep", "Pailin", "Kandal", "Preah Sihanouk"],

  /** Towns: capital first, then by size (bigger towns win when labels collide). [lon, lat] */
  towns: [
    { name: "Phnom Penh", at: [104.917, 11.55], kind: "capital" },
    { name: "Siem Reap", at: [103.86, 13.362], kind: "city" },
    { name: "Battambang", at: [103.198, 13.095], kind: "city" },
    { name: "Sihanoukville", at: [103.53, 10.609], kind: "city" },
    { name: "Kampong Cham", at: [105.46, 11.993], kind: "town" },
    { name: "Kampot", at: [104.181, 10.594], kind: "town" },
    { name: "Kep", at: [104.317, 10.483], kind: "town" },
    { name: "Pursat", at: [103.919, 12.539], kind: "town" },
    { name: "Kampong Chhnang", at: [104.667, 12.25], kind: "town" },
    { name: "Kampong Thom", at: [104.889, 12.712], kind: "town" },
    { name: "Kratie", at: [106.016, 12.488], kind: "town" },
    { name: "Stung Treng", at: [105.97, 13.526], kind: "town" },
    { name: "Banlung", at: [106.987, 13.739], kind: "town" },
    { name: "Sen Monorom", at: [107.199, 12.457], kind: "town" },
    { name: "Koh Kong", at: [102.983, 11.617], kind: "town" },
    { name: "Takeo", at: [104.785, 10.99], kind: "town" },
    { name: "Svay Rieng", at: [105.799, 11.088], kind: "town" },
    { name: "Prey Veng", at: [105.325, 11.485], kind: "town" },
    { name: "Kampong Speu", at: [104.52, 11.453], kind: "town" },
    { name: "Preah Vihear", at: [104.973, 13.807], kind: "town" },
    { name: "Sisophon", at: [102.974, 13.586], kind: "town" },
    { name: "Pailin", at: [102.609, 12.849], kind: "town" },
    { name: "Samraong", at: [103.518, 14.182], kind: "town" },
  ],

  /** Seas, rivers, lakes and neighbouring countries. [lon, lat] */
  extraLabels: [
    { text: "Tonlé Sap", at: [104.15, 12.85], kind: "water" },
    { text: "Mekong", at: [105.86, 13.0], kind: "water" },
    { text: "Gulf of Thailand", at: [101.6, 11.2], kind: "sea" },
    { text: "South China Sea", at: [108.9, 10.4], kind: "sea" },
    { text: "Thailand", at: [101.3, 14.3], kind: "country" },
    { text: "Laos", at: [106.2, 14.75], kind: "country" },
    { text: "Vietnam", at: [108.25, 14.1], kind: "country" },
  ],
};

/** All countries that have a detail map (only Cambodia so far). */
export const detailMaps: DetailMap[] = [cambodiaDetail];
