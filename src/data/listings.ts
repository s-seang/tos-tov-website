/* =============================================================
   LISTINGS DATA (hotels + restaurants)
   These are SAMPLE listings for the design. Replace them with
   real partners (or data from your API) before launch.
   ============================================================= */
import type { Listing } from "@/types";

/* ---------- Where to stay ---------- */
export const stays: Listing[] = [
  {
    id: "lotus-courtyard",
    kind: "stay",
    name: "Lotus Courtyard Villa",
    province: "Siem Reap",
    detail: "Pool villa, 10 min by tuk-tuk to Angkor",
    price: "from $54 / night",
  },
  {
    id: "riverside-house",
    kind: "stay",
    name: "Riverside Wooden House",
    province: "Kampot",
    detail: "Guesthouse with kayaks on the river",
    price: "from $28 / night",
  },
  {
    id: "mekong-loft",
    kind: "stay",
    name: "Mekong Loft",
    province: "Phnom Penh",
    detail: "Apartment near the Royal Palace",
    price: "from $41 / night",
  },
];

/* ---------- Where to eat ---------- */
export const restaurants: Listing[] = [
  {
    id: "krovanh-kitchen",
    kind: "eat",
    name: "Krovanh Kitchen",
    province: "Siem Reap",
    detail: "Fish amok and Khmer curries",
    price: "$8–15 per person",
  },
  {
    id: "pepper-crab-house",
    kind: "eat",
    name: "Pepper Crab House",
    province: "Kep",
    detail: "Crab with green Kampot pepper, by the market",
    price: "$10–20 per person",
  },
  {
    id: "night-market-table",
    kind: "eat",
    name: "Sisowath Street Table",
    province: "Phnom Penh",
    detail: "Lok lak and noodle soups on the riverfront",
    price: "$4–9 per person",
  },
];
