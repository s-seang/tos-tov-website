/* =============================================================
   PLACES DATA
   - featuredPlaces → the 3 white cards under the hero
   - morePlaces     → the "More places" carousel
   - provinces      → options in the search bar / booking form
   `video` is a YouTube video id, played in the video pop-up.
   ============================================================= */
import type { Place } from "@/types";

/* ---------- Featured (3 cards) ---------- */
export const featuredPlaces: Place[] = [
  {
    id: "angkor",
    name: "Angkor Temples",
    province: "Siem Reap",
    summary:
      "Hundreds of Khmer temples built between the 9th and 15th centuries, from Angkor Wat to the tree-wrapped walls of Ta Prohm. Start at sunrise to beat the heat.",
    image: "/images/ta-prohm.jpg",
    imageAlt: "Tree roots growing over the stone walls of Ta Prohm temple",
    video: "8Sikr6yUQbk",
    mapNames: ["Angkor Wat"],
  },
  {
    id: "royal-palace",
    name: "Royal Palace",
    province: "Phnom Penh",
    summary:
      "The king's residence by the Tonlé Sap river, with golden spires, the Throne Hall and the Silver Pagoda. Cover your shoulders and knees to go inside.",
    image: "/images/royal-palace.jpg",
    imageAlt: "The golden Throne Hall of the Royal Palace in Phnom Penh",
    video: "aEVBkY53AK4",
  },
  {
    id: "kep",
    name: "Kep Beach",
    province: "Kep",
    summary:
      "A quiet seaside town known for its crab market and Kampot pepper. Spend the morning on the sand and the evening eating fresh crab by the water.",
    image: "/images/kep-beach.jpg",
    imageAlt: "Sandy beach in Kep with forested hills behind it",
    video: "mWazGJ3NeuM",
  },
];

/* ---------- More places (carousel) ---------- */
export const morePlaces: Place[] = [
  {
    id: "bayon",
    name: "Bayon Temple",
    province: "Siem Reap",
    summary: "216 calm stone faces in the heart of Angkor Thom.",
    image: "/images/bayon.jpg",
    imageAlt: "Stone towers of the Bayon temple",
    video: "bfyoeaKF0fA",
  },
  {
    id: "bokor",
    name: "Bokor Mountain",
    province: "Kampot",
    summary: "Cool air, mist and an abandoned 1920s hill station.",
    image: "/images/bokor.jpg",
    imageAlt: "The old Bokor Palace hotel on Bokor Mountain",
    video: "Ty05gCPdp2I",
  },
  {
    id: "tonle-sap",
    name: "Tonlé Sap Lake",
    province: "Siem Reap",
    summary: "Floating villages on Southeast Asia's largest lake.",
    image: "/images/tonle-sap.jpg",
    imageAlt: "Boat passing floating houses on Tonlé Sap lake",
    video: "yt9aXUddfnQ",
  },
  {
    id: "bamboo-train",
    name: "Bamboo Train",
    province: "Battambang",
    summary: "Ride a bamboo platform along the old rail line.",
    image: "/images/bamboo-train.jpg",
    imageAlt: "A bamboo train platform being set on the rails",
    video: "r_Y0xt4OMV0",
  },
  {
    id: "bou-sra",
    name: "Bou Sra Waterfall",
    province: "Mondulkiri",
    summary: "A two-tier waterfall in the eastern highlands.",
    image: "/images/bou-sra.jpg",
    imageAlt: "Bou Sra waterfall dropping over dark rocks",
    video: "uubfGJFDZ2s",
  },
  {
    id: "phnom-kulen",
    name: "Phnom Kulen",
    province: "Siem Reap",
    summary: "Sacred mountain with river carvings and a reclining Buddha.",
    image: "/images/phnom-kulen.jpg",
    imageAlt: "Forest and water on Phnom Kulen mountain",
    video: "lSgVxPxlonA",
  },
  {
    id: "banteay-srei",
    name: "Banteay Srei",
    province: "Siem Reap",
    summary: "Small pink-sandstone temple with the finest carvings at Angkor.",
    image: "/images/banteay-srei.jpg",
    imageAlt: "Pink sandstone towers of Banteay Srei temple",
    video: "ha2JE_ucGBg",
  },
  {
    id: "koh-rong-sanloem",
    name: "Koh Rong Sanloem",
    province: "Preah Sihanouk",
    summary: "Island jungle, clear streams and quiet bays.",
    image: "/images/koh-rong-sanloem.jpg",
    imageAlt: "A stream running through jungle on Koh Rong Sanloem",
    video: "MXSmXoM1Y3M",
  },
];

/* ---------- Provinces for the search bar ---------- */
export const provinces: string[] = [
  "Siem Reap",
  "Phnom Penh",
  "Kampot",
  "Kep",
  "Preah Sihanouk",
  "Battambang",
  "Mondulkiri",
];
