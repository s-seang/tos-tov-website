/* =============================================================
   TRIP PLANNER DATA (/plan/<country>)
   What the planner needs on top of the data the site already has.
   Photos, summaries and videos are NOT repeated here: they come
   from allPlaces.ts (countries.ts + guides.ts + places.ts) and,
   for places with an `exploreId`, from explore.ts (checked hours,
   tickets, menus, rooms). See src/lib/trip.ts.

   Per country:
   - arrival:  the city the trip starts and ends in (main airport)
   - speed:    average door-to-door ground speed, km/h, for travel
               time ESTIMATES (straight-line distance × 1.3 ÷ speed)
   - ground:   "road" or "train" (how most people travel between stops)
   - flyOver:  above this road distance (km) the planner suggests a
               domestic flight instead
   - costs:    ROUGH PLANNING ESTIMATES in US dollars, written by
               hand from general travel price levels. NOT checked
               against an official source and not a quote: the page
               always labels them "estimate". Edit them freely.
               stay  = one room, one night (2 people share a room)
               food / local / other = per person, per day
               level = multiplier for intercity transport costs

   Per stop:
   - name:      must match allPlaces.ts (or set exploreId)
   - base:      the town you sleep in while visiting it
   - spots:     extra area names to match food / stay tips in guides.ts
   - interests: what the place is good for (planner matching)
   - setting:   "city" (in or next to a city) or "region" (countryside,
                islands, parks)
   - hours:     suggested visiting time (planning guide, not a rule)
   - boat:      an island reached by ferry (adds boat time to the trip there
                and back); boat trips that are part of the visit don't count
   - feeGroup:  stops sharing one ticket (e.g. the Angkor Pass) pay once
   - window / closedDays: visiting hours for places whose published
                hours (explore.ts) are text only, restated from those
                lines so the planner can schedule around them.
                Places with `hours.periods` in explore.ts need neither.
   ============================================================= */

export type Interest =
  | "nature"
  | "beaches"
  | "adventure"
  | "culture"
  | "history"
  | "shopping"
  | "nightlife"
  | "food"
  | "local"
  | "relaxation";

export type Budget = "economy" | "moderate" | "luxury";

export interface TripStopData {
  name: string;
  /** Explore place with checked details (hours, tickets...). */
  exploreId?: string;
  /** [longitude, latitude]; leave out to use the point from countries.ts. */
  at?: [number, number];
  kind?: "icon" | "gem";
  base: string;
  spots?: string[];
  interests: Interest[];
  setting: "city" | "region";
  hours: number;
  boat?: boolean;
  feeGroup?: string;
  /** Visiting window "HH:MM" (evening shows: opens 17:00 or later). */
  window?: { open: string; close: string };
  /** Days it is closed (0 = Sunday). */
  closedDays?: number[];
  /** Best in the evening (our planning choice, e.g. a nightlife street with no published hours). */
  evening?: boolean;
}

export interface TripCountryData {
  countryId: string;
  slug: string;
  arrival: { name: string; at: [number, number]; spots?: string[] };
  speed: number;
  ground: "road" | "train";
  flyOver: number;
  costs: { level: number } & Record<Budget, { stay: number; food: number; local: number; other: number }>;
  stops: TripStopData[];
}

/** Map positions for checked restaurants, cafés and hotels (explore.ts), [lon, lat]. */
export const exploreAt: Record<string, [number, number]> = {
  "kep-crab-market": [104.318, 10.484],
  "raffles-le-royal": [104.917, 11.579],
  "raffles-grand-hotel-dangkor": [103.857, 13.366],
  "tsukiji-outer-market": [139.77, 35.665],
  "cafe-de-flore": [2.333, 48.854],
  "caffe-florian": [12.338, 45.434],
};

/** Labels for the questionnaire chips (order = order shown). */
export const INTERESTS: { id: Interest; label: string }[] = [
  { id: "nature", label: "Nature" },
  { id: "beaches", label: "Beaches" },
  { id: "adventure", label: "Adventure" },
  { id: "culture", label: "Culture" },
  { id: "history", label: "History" },
  { id: "shopping", label: "Shopping" },
  { id: "nightlife", label: "Nightlife" },
  { id: "food", label: "Food" },
  { id: "local", label: "Local experiences" },
  { id: "relaxation", label: "Relaxation" },
];

export const tripCountries: TripCountryData[] = [
  /* ---------- Cambodia ---------- */
  {
    countryId: "116",
    slug: "cambodia",
    arrival: { name: "Phnom Penh", at: [104.917, 11.55] },
    speed: 45,
    ground: "road",
    flyOver: 600,
    costs: {
      level: 1,
      economy: { stay: 15, food: 10, local: 5, other: 5 },
      moderate: { stay: 50, food: 25, local: 15, other: 10 },
      luxury: { stay: 220, food: 70, local: 40, other: 25 },
    },
    stops: [
      { name: "Angkor Temples", exploreId: "angkor-wat", at: [103.867, 13.4125], kind: "icon", base: "Siem Reap", interests: ["history", "culture"], setting: "region", hours: 8, feeGroup: "angkor" },
      { name: "Bayon Temple", at: [103.859, 13.441], base: "Siem Reap", interests: ["history", "culture"], setting: "region", hours: 2.5, feeGroup: "angkor" },
      { name: "Banteay Srei", at: [103.963, 13.599], base: "Siem Reap", interests: ["history", "culture"], setting: "region", hours: 2.5, feeGroup: "angkor" },
      { name: "Phnom Kulen", exploreId: "phnom-kulen", at: [104.1, 13.56], base: "Siem Reap", interests: ["nature", "adventure", "history"], setting: "region", hours: 6 },
      { name: "Tonlé Sap Lake", at: [103.83, 13.24], base: "Siem Reap", interests: ["local", "nature"], setting: "region", hours: 4 },
      // Published: "Show: 8:00 PM nightly (about 1 hour)"
      { name: "Phare, The Cambodian Circus", exploreId: "phare-circus", at: [103.84, 13.35], kind: "gem", base: "Siem Reap", interests: ["culture", "nightlife", "local"], setting: "city", hours: 1.5, window: { open: "20:00", close: "21:30" } },
      // No published hours (a public street): planned for the evening, hours shown as unavailable
      { name: "Pub Street", exploreId: "pub-street", at: [103.856, 13.355], kind: "icon", base: "Siem Reap", spots: ["Old Market"], interests: ["nightlife", "food", "local"], setting: "city", hours: 2, evening: true },
      { name: "Royal Palace", exploreId: "royal-palace", at: [104.931, 11.564], base: "Phnom Penh", interests: ["culture", "history"], setting: "city", hours: 2.5 },
      { name: "Tuol Sleng Genocide Museum", exploreId: "tuol-sleng", at: [104.918, 11.549], kind: "icon", base: "Phnom Penh", interests: ["history"], setting: "city", hours: 2.5 },
      { name: "Kep Beach", at: [104.31, 10.483], base: "Kep", interests: ["beaches", "food", "relaxation"], setting: "region", hours: 4 },
      { name: "Bokor Mountain", at: [104.02, 10.62], base: "Kampot", interests: ["nature", "history", "adventure"], setting: "region", hours: 5 },
      { name: "Koh Rong Sanloem", exploreId: "koh-rong-sanloem", base: "Koh Rong Sanloem", interests: ["beaches", "relaxation", "nature"], setting: "region", hours: 8, boat: true },
      { name: "Koh Kong Island", exploreId: "koh-kong-island", at: [103.0, 11.35], kind: "gem", base: "Koh Kong", interests: ["beaches", "nature", "adventure"], setting: "region", hours: 7, boat: true },
      { name: "Bamboo Train", exploreId: "bamboo-train", base: "Battambang", interests: ["local", "adventure"], setting: "region", hours: 2 },
      { name: "Bou Sra Waterfall", exploreId: "bou-sra", base: "Sen Monorom", interests: ["nature", "adventure"], setting: "region", hours: 4 },
    ],
  },

  /* ---------- Thailand ---------- */
  {
    countryId: "764",
    slug: "thailand",
    arrival: { name: "Bangkok", at: [100.5, 13.75] },
    speed: 60,
    ground: "road",
    flyOver: 550,
    costs: {
      level: 1.2,
      economy: { stay: 20, food: 12, local: 6, other: 5 },
      moderate: { stay: 60, food: 30, local: 15, other: 12 },
      luxury: { stay: 250, food: 80, local: 45, other: 30 },
    },
    stops: [
      { name: "Wat Arun", exploreId: "wat-arun", base: "Bangkok", interests: ["culture", "history", "shopping", "nightlife", "food"], setting: "city", hours: 3 },
      { name: "Chiang Mai", base: "Chiang Mai", interests: ["culture", "food", "shopping", "local"], setting: "city", hours: 7 },
      { name: "Krabi", base: "Krabi", interests: ["beaches", "adventure", "relaxation", "nature"], setting: "region", hours: 8 },
      { name: "Pai", base: "Pai", interests: ["nature", "relaxation", "local", "adventure"], setting: "region", hours: 6 },
      { name: "Sukhothai", base: "Sukhothai", interests: ["history", "culture"], setting: "region", hours: 5 },
      { name: "Khao Sok", base: "Khao Sok", interests: ["nature", "adventure"], setting: "region", hours: 8 },
    ],
  },

  /* ---------- Vietnam ---------- */
  {
    countryId: "704",
    slug: "vietnam",
    arrival: { name: "Hanoi", at: [105.85, 21.03], spots: ["Hanoi"] },
    speed: 45,
    ground: "road",
    flyOver: 450,
    costs: {
      level: 1,
      economy: { stay: 15, food: 10, local: 5, other: 5 },
      moderate: { stay: 50, food: 25, local: 15, other: 10 },
      luxury: { stay: 200, food: 70, local: 40, other: 25 },
    },
    stops: [
      { name: "Ha Long Bay", base: "Ha Long", spots: ["Hanoi"], interests: ["nature", "relaxation", "adventure"], setting: "region", hours: 8 },
      { name: "Hoi An", base: "Hoi An", interests: ["culture", "food", "shopping", "beaches", "history"], setting: "city", hours: 6 },
      { name: "Mekong Delta", base: "Can Tho", spots: ["Ho Chi Minh City"], interests: ["local", "food", "nature"], setting: "region", hours: 7 },
      { name: "Ha Giang", base: "Ha Giang", interests: ["adventure", "nature", "local"], setting: "region", hours: 8 },
      { name: "Phong Nha", base: "Phong Nha", interests: ["nature", "adventure"], setting: "region", hours: 7 },
    ],
  },

  /* ---------- Laos ---------- */
  {
    countryId: "418",
    slug: "laos",
    arrival: { name: "Vientiane", at: [102.6, 17.97] },
    speed: 35,
    ground: "road",
    flyOver: 450,
    costs: {
      level: 1,
      economy: { stay: 15, food: 10, local: 5, other: 5 },
      moderate: { stay: 45, food: 22, local: 14, other: 10 },
      luxury: { stay: 180, food: 60, local: 35, other: 25 },
    },
    stops: [
      { name: "Luang Prabang", base: "Luang Prabang", interests: ["culture", "history", "local", "food", "relaxation"], setting: "city", hours: 7 },
      { name: "Vang Vieng", base: "Vang Vieng", interests: ["adventure", "nature", "nightlife"], setting: "region", hours: 7 },
      { name: "Plain of Jars", base: "Phonsavan", interests: ["history"], setting: "region", hours: 5 },
      { name: "4,000 Islands", base: "4,000 Islands", interests: ["relaxation", "nature", "local"], setting: "region", hours: 7, boat: true },
    ],
  },

  /* ---------- Japan ---------- */
  {
    countryId: "392",
    slug: "japan",
    arrival: { name: "Tokyo", at: [139.69, 35.69] },
    speed: 130,
    ground: "train",
    flyOver: 900,
    costs: {
      level: 2.5,
      economy: { stay: 40, food: 30, local: 15, other: 10 },
      moderate: { stay: 130, food: 60, local: 25, other: 20 },
      luxury: { stay: 450, food: 150, local: 60, other: 40 },
    },
    stops: [
      { name: "Tokyo", base: "Tokyo", interests: ["food", "shopping", "nightlife", "culture"], setting: "city", hours: 8 },
      // Published: "Business hours: 9:00 AM – 2:00 PM", "Many shops are closed on Sundays"
      { name: "Tsukiji Outer Market", exploreId: "tsukiji-outer-market", at: [139.77, 35.665], kind: "gem", base: "Tokyo", interests: ["food", "local"], setting: "city", hours: 2, window: { open: "09:00", close: "14:00" }, closedDays: [0] },
      { name: "Kyoto", base: "Kyoto", spots: ["Osaka"], interests: ["culture", "history", "food"], setting: "city", hours: 8 },
      { name: "Mount Fuji", base: "Mount Fuji", interests: ["nature", "relaxation", "adventure"], setting: "region", hours: 6 },
      { name: "Shirakawa-go", exploreId: "shirakawa-go", base: "Shirakawa-go", interests: ["culture", "history", "local"], setting: "region", hours: 4 },
      { name: "Yakushima", base: "Yakushima", interests: ["nature", "adventure"], setting: "region", hours: 8, boat: true },
    ],
  },

  /* ---------- India ---------- */
  {
    countryId: "356",
    slug: "india",
    arrival: { name: "Delhi", at: [77.21, 28.61], spots: ["Delhi"] },
    speed: 45,
    ground: "road",
    flyOver: 500,
    costs: {
      level: 1,
      economy: { stay: 15, food: 8, local: 5, other: 5 },
      moderate: { stay: 55, food: 20, local: 15, other: 10 },
      luxury: { stay: 250, food: 60, local: 45, other: 25 },
    },
    stops: [
      // Published: "Closed on Fridays"
      { name: "Taj Mahal", exploreId: "taj-mahal", base: "Agra", interests: ["history", "culture"], setting: "city", hours: 4, closedDays: [5] },
      { name: "Jaipur", base: "Jaipur", interests: ["history", "culture", "shopping", "food"], setting: "city", hours: 7 },
      { name: "Kerala backwaters", base: "Alleppey", spots: ["Kerala"], interests: ["relaxation", "nature", "local", "food"], setting: "region", hours: 7 },
      { name: "Hampi", base: "Hampi", interests: ["history", "adventure", "culture"], setting: "region", hours: 7 },
      { name: "Spiti Valley", base: "Kaza", interests: ["adventure", "nature", "local"], setting: "region", hours: 8 },
    ],
  },

  /* ---------- France ---------- */
  {
    countryId: "250",
    slug: "france",
    arrival: { name: "Paris", at: [2.35, 48.86] },
    speed: 90,
    ground: "train",
    flyOver: 800,
    costs: {
      level: 2.5,
      economy: { stay: 60, food: 35, local: 12, other: 10 },
      moderate: { stay: 160, food: 70, local: 25, other: 20 },
      luxury: { stay: 500, food: 180, local: 70, other: 45 },
    },
    stops: [
      { name: "Eiffel Tower", exploreId: "eiffel-tower", base: "Paris", interests: ["culture", "history", "shopping", "nightlife", "food"], setting: "city", hours: 3 },
      { name: "Café de Flore", exploreId: "cafe-de-flore", at: [2.333, 48.854], kind: "gem", base: "Paris", interests: ["food", "culture", "local"], setting: "city", hours: 1.5 },
      { name: "Mont-Saint-Michel", base: "Mont-Saint-Michel", spots: ["Normandy"], interests: ["history", "culture"], setting: "region", hours: 5 },
      { name: "Nice", base: "Nice", interests: ["beaches", "food", "relaxation", "nightlife"], setting: "city", hours: 6 },
      { name: "Loire Valley", base: "Loire Valley", interests: ["history", "culture", "relaxation"], setting: "region", hours: 7 },
      { name: "Gorges du Verdon", base: "Gorges du Verdon", spots: ["Provence"], interests: ["nature", "adventure"], setting: "region", hours: 6 },
    ],
  },

  /* ---------- Italy ---------- */
  {
    countryId: "380",
    slug: "italy",
    arrival: { name: "Rome", at: [12.5, 41.9] },
    speed: 90,
    ground: "train",
    flyOver: 800,
    costs: {
      level: 2.3,
      economy: { stay: 55, food: 35, local: 12, other: 10 },
      moderate: { stay: 150, food: 65, local: 25, other: 20 },
      luxury: { stay: 480, food: 170, local: 70, other: 45 },
    },
    stops: [
      { name: "Colosseum", exploreId: "colosseum", base: "Rome", interests: ["history", "culture", "food", "shopping"], setting: "city", hours: 4 },
      { name: "Venice", base: "Venice", interests: ["culture", "history", "food"], setting: "city", hours: 7 },
      { name: "Caffè Florian", exploreId: "caffe-florian", at: [12.338, 45.434], kind: "gem", base: "Venice", interests: ["food", "culture"], setting: "city", hours: 1.5 },
      { name: "Amalfi Coast", base: "Amalfi Coast", spots: ["Campania"], interests: ["beaches", "relaxation", "food", "nature"], setting: "region", hours: 8 },
      { name: "Matera", base: "Matera", interests: ["history", "culture", "local"], setting: "region", hours: 5 },
      { name: "Dolomites", base: "Dolomites", interests: ["nature", "adventure"], setting: "region", hours: 8 },
    ],
  },

  /* ---------- Egypt ---------- */
  {
    countryId: "818",
    slug: "egypt",
    arrival: { name: "Cairo", at: [31.24, 30.04] },
    speed: 70,
    ground: "road",
    flyOver: 500,
    costs: {
      level: 1.1,
      economy: { stay: 20, food: 10, local: 6, other: 6 },
      moderate: { stay: 60, food: 25, local: 15, other: 12 },
      luxury: { stay: 250, food: 70, local: 45, other: 30 },
    },
    stops: [
      { name: "Pyramids of Giza", base: "Cairo", interests: ["history", "culture", "shopping", "food"], setting: "city", hours: 5 },
      { name: "Luxor", base: "Luxor", interests: ["history", "culture"], setting: "city", hours: 8 },
      { name: "Abu Simbel", base: "Aswan", interests: ["history", "culture", "local"], setting: "region", hours: 6 },
      { name: "Siwa Oasis", base: "Siwa", interests: ["relaxation", "nature", "local"], setting: "region", hours: 7 },
      { name: "White Desert", base: "Farafra", interests: ["adventure", "nature"], setting: "region", hours: 8 },
    ],
  },

  /* ---------- United States ---------- */
  {
    countryId: "840",
    slug: "united-states",
    arrival: { name: "New York City", at: [-74.0, 40.71] },
    speed: 90,
    ground: "road",
    flyOver: 700,
    costs: {
      level: 2.8,
      economy: { stay: 80, food: 40, local: 20, other: 12 },
      moderate: { stay: 200, food: 80, local: 40, other: 25 },
      luxury: { stay: 550, food: 200, local: 100, other: 50 },
    },
    stops: [
      { name: "New York City", base: "New York City", spots: ["New York"], interests: ["shopping", "food", "nightlife", "culture"], setting: "city", hours: 8 },
      { name: "Grand Canyon", base: "Grand Canyon", spots: ["South Rim"], interests: ["nature", "adventure"], setting: "region", hours: 7 },
      { name: "Yosemite", exploreId: "yosemite", base: "Yosemite", spots: ["California"], interests: ["nature", "adventure"], setting: "region", hours: 8 },
      { name: "Olympic National Park", base: "Port Angeles", spots: ["Washington"], interests: ["nature", "adventure", "beaches"], setting: "region", hours: 8 },
      { name: "Great Smoky Mountains", base: "Gatlinburg", spots: ["Tennessee"], interests: ["nature", "relaxation"], setting: "region", hours: 7 },
    ],
  },

  /* ---------- Brazil ---------- */
  {
    countryId: "076",
    slug: "brazil",
    arrival: { name: "Rio de Janeiro", at: [-43.2, -22.9] },
    speed: 60,
    ground: "road",
    flyOver: 600,
    costs: {
      level: 1.5,
      economy: { stay: 30, food: 15, local: 8, other: 8 },
      moderate: { stay: 80, food: 35, local: 20, other: 15 },
      luxury: { stay: 300, food: 90, local: 55, other: 35 },
    },
    stops: [
      { name: "Christ the Redeemer", base: "Rio de Janeiro", interests: ["culture", "beaches", "nightlife", "food"], setting: "city", hours: 4 },
      { name: "Iguaçu Falls", base: "Foz do Iguaçu", spots: ["Paraná"], interests: ["nature", "adventure"], setting: "region", hours: 7 },
      { name: "Amazon (Manaus)", base: "Manaus", spots: ["Amazonas"], interests: ["nature", "adventure", "local"], setting: "region", hours: 8 },
      { name: "Lençóis Maranhenses", base: "Barreirinhas", interests: ["nature", "adventure"], setting: "region", hours: 7 },
      { name: "Chapada Diamantina", base: "Lençóis", spots: ["Bahia"], interests: ["nature", "adventure"], setting: "region", hours: 8 },
    ],
  },

  /* ---------- Peru ---------- */
  {
    countryId: "604",
    slug: "peru",
    arrival: { name: "Lima", at: [-77.04, -12.05], spots: ["Lima"] },
    speed: 40,
    ground: "road",
    flyOver: 450,
    costs: {
      level: 1.2,
      economy: { stay: 20, food: 10, local: 6, other: 6 },
      moderate: { stay: 60, food: 28, local: 15, other: 12 },
      luxury: { stay: 280, food: 80, local: 45, other: 30 },
    },
    stops: [
      { name: "Machu Picchu", base: "Cusco", spots: ["Machu Picchu"], interests: ["history", "culture", "adventure"], setting: "region", hours: 8 },
      { name: "Lake Titicaca", base: "Puno", interests: ["local", "culture", "nature"], setting: "region", hours: 6 },
      { name: "Colca Canyon", base: "Chivay", interests: ["nature", "adventure"], setting: "region", hours: 7 },
      { name: "Huacachina", base: "Huacachina", interests: ["adventure", "relaxation"], setting: "region", hours: 4 },
    ],
  },

  /* ---------- Australia ---------- */
  {
    countryId: "036",
    slug: "australia",
    arrival: { name: "Sydney", at: [151.21, -33.87] },
    speed: 85,
    ground: "road",
    flyOver: 700,
    costs: {
      level: 2.5,
      economy: { stay: 60, food: 40, local: 15, other: 10 },
      moderate: { stay: 170, food: 75, local: 30, other: 22 },
      luxury: { stay: 480, food: 180, local: 80, other: 45 },
    },
    stops: [
      { name: "Sydney Opera House", base: "Sydney", interests: ["culture", "beaches", "food", "nightlife", "shopping"], setting: "city", hours: 4 },
      { name: "Great Barrier Reef", base: "Cairns", spots: ["Queensland"], interests: ["nature", "adventure", "beaches"], setting: "region", hours: 8 },
      { name: "Uluru", base: "Yulara", spots: ["Northern Territory"], interests: ["nature", "culture"], setting: "region", hours: 6 },
      { name: "Kangaroo Island", base: "Kangaroo Island", interests: ["nature", "relaxation"], setting: "region", hours: 8, boat: true },
      { name: "Cradle Mountain", base: "Cradle Mountain", interests: ["nature", "adventure"], setting: "region", hours: 7 },
    ],
  },
];

export const tripCountriesById = new Map(tripCountries.map((t) => [t.countryId, t]));
