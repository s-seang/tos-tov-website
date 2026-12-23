/* =============================================================
   EXPLORE THE WORLD (section under "Suggested for You" + the
   detail pages at /explore/<id>)

   RULE: only facts that were checked on an official page (or,
   where noted, Wikipedia) go here, each with its `sources`.
   Anything not verified is simply left out, and the page shows
   "Information unavailable". Never fill gaps with guesses.
   Checked on 23 December 2026: prices and hours change, so
   re-check the sources before relying on them.

   Each place has a `type` with its own fields:
   - attraction → tickets
   - restaurant / cafe → cuisine, menu, reservations
   - hotel → rooms, amenities, check-in / check-out, booking
   ============================================================= */

/* ---------- Shared shapes ---------- */
export type ExploreFilter = "attractions" | "gems" | "restaurants" | "cafes" | "hotels" | "nature" | "culture";

/** Cheapest standard adult entry or typical item: free · $ under US$10 · $$ US$10–40 · $$$ over US$40. */
export type PriceBand = "free" | "$" | "$$" | "$$$";

export interface Source {
  label: string;
  url: string;
}

export interface PhotoMedia {
  type: "photo";
  src: string;
  alt: string;
  /** Empty author = the credit was not recorded when the photo was added. */
  credit: { author: string; license: string; url: string };
}
export interface VideoMedia {
  type: "video";
  /** YouTube id; every id was checked to exist and allow embedding. */
  id: string;
  title: string;
  /** Who filmed it (YouTube channel). */
  channel: string;
}
export type Media = PhotoMedia | VideoMedia;

export interface OpeningHours {
  /** IANA time zone, for the "open now" check. */
  timeZone: string;
  /** Machine-readable hours (days: 0 = Sunday). Close earlier than open = after midnight. */
  periods?: { days: number[]; open: string; close: string }[];
  /** The hours as published, shown as text. */
  lines: string[];
  /** Seasonal hours: no "open now" after this date (YYYY-MM-DD). */
  validUntil?: string;
  note?: string;
  source: Source;
}

export interface Contact {
  address?: string;
  phone?: string[];
  email?: string;
  website?: string;
}

interface PlaceBase {
  id: string;
  name: string;
  filters: ExploreFilter[];
  /** Short category, e.g. "Temple", "Waterfall", "Historic café". */
  category: string;
  city: string;
  province?: string;
  country: string;
  /** Same id as the world map (countries.ts). */
  countryId: string;
  /** One line for the card. */
  tagline: string;
  summary: string;
  highlights: string[];
  /** First photo is the card photo (or the first video's thumbnail). */
  media: Media[];
  /** Searched on Google Maps for the map and directions. */
  mapQuery: string;
  price?: PriceBand;
  hours?: OpeningHours;
  contact?: Contact;
  sources: Source[];
}

export interface Attraction extends PlaceBase {
  type: "attraction";
  tickets?: { items: { label: string; price: string }[]; note?: string; bookingUrl?: string; source: Source };
}

export interface Eatery extends PlaceBase {
  type: "restaurant" | "cafe";
  cuisine: string;
  priceRange?: string;
  reservations?: string;
  menu?: { note?: string; source: Source; sections: { title: string; items: { name: string; price: string; detail?: string }[] }[] };
}

export interface Hotel extends PlaceBase {
  type: "hotel";
  rooms?: { names: string[]; note?: string; source: Source };
  /** Nightly rates change daily, so they are never stored: link to live booking. */
  bookingUrl?: string;
  amenities?: string[];
  checkIn?: string;
  checkOut?: string;
}

export type ExplorePlace = Attraction | Eatery | Hotel;

/* ---------- Filter labels (order = order of the chips) ---------- */
export const FILTERS: { id: ExploreFilter | "all"; label: string }[] = [
  { id: "all", label: "All places" },
  { id: "attractions", label: "Tourist attractions" },
  { id: "gems", label: "Local gems" },
  { id: "restaurants", label: "Restaurants" },
  { id: "cafes", label: "Cafés & bars" },
  { id: "hotels", label: "Hotels & resorts" },
  { id: "nature", label: "Nature & adventure" },
  { id: "culture", label: "Cultural experiences" },
];

export const PRICE_LABELS: Record<PriceBand, string> = {
  free: "Free",
  $: "$ · under US$10",
  $$: "$$ · US$10–40",
  $$$: "$$$ · over US$40",
};

export const TYPE_LABELS: Record<ExplorePlace["type"], string> = {
  attraction: "Attraction",
  restaurant: "Food",
  cafe: "Café & bar",
  hotel: "Hotel",
};

/* ---------- Helpers for photo credits ---------- */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
const photo = (src: string, alt: string, author: string, license: string, file: string): PhotoMedia => ({
  type: "photo",
  src,
  alt,
  credit: { author, license, url: file ? commons(file) : "" },
});
const video = (id: string, title: string, channel: string): VideoMedia => ({ type: "video", id, title, channel });

/* Sources used by more than one place */
const ANGKOR_TICKETS: Source = { label: "Angkor Enterprise (official tickets)", url: "https://www.angkorenterprise.gov.kh/en/available-tickets" };

/* =============================================================
   THE PLACES
   ============================================================= */
export const explorePlaces: ExplorePlace[] = [
  /* ======================= CAMBODIA ======================= */
  {
    id: "angkor-wat",
    type: "attraction",
    name: "Angkor Wat",
    filters: ["attractions", "culture"],
    category: "Temple",
    city: "Siem Reap",
    province: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "The largest religious monument in the world.",
    summary:
      "Built in the early 12th century by King Suryavarman II, Angkor Wat is the centrepiece of the Angkor Archaeological Park, a UNESCO World Heritage Site. Its five lotus-bud towers, long bas-relief galleries and wide moat make it the symbol of Cambodia, shown on the national flag.",
    highlights: [
      "Sunrise behind the five towers, reflected in the lotus ponds",
      "Hundreds of metres of carved bas-reliefs, including the Churning of the Ocean of Milk",
      "The steep climb to the upper terrace (Bakan)",
    ],
    media: [
      photo("/images/angkor-wat.jpg", "Angkor Wat's five towers reflected in the pond in front of it", "Bjørn Christian Tørrissen", "CC BY-SA 4.0", "Angkor_Wat.jpg"),
      photo("/images/angkor-wat-golden.jpg", "Angkor Wat in golden evening light, reflected in the water", "Radek Kucharski", "CC BY 2.0", "Angkor_Wat_Reflection_(46810498612).jpg"),
      video("8Sikr6yUQbk", "Angkor Wat: full tour", "Luxury Travel Expert"),
    ],
    mapQuery: "Angkor Wat, Siem Reap, Cambodia",
    price: "$$",
    hours: {
      timeZone: "Asia/Phnom_Penh",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "05:00", close: "18:30" }],
      lines: ["Angkor Temples Park: entry from 5:00 AM, closing 6:30 PM"],
      note: "The official page gives park hours; separate hours for Angkor Wat itself are not published there.",
      source: ANGKOR_TICKETS,
    },
    tickets: {
      items: [
        { label: "1-day Angkor Pass", price: "US$37" },
        { label: "3-day pass (use within 10 days)", price: "US$62" },
        { label: "7-day pass (use within 30 days)", price: "US$72" },
      ],
      bookingUrl: "https://www.angkorenterprise.gov.kh/en/available-tickets",
      source: ANGKOR_TICKETS,
    },
    contact: { website: "https://www.angkorenterprise.gov.kh/en/" },
    sources: [ANGKOR_TICKETS],
  },
  {
    id: "royal-palace",
    type: "attraction",
    name: "Royal Palace",
    filters: ["attractions", "culture"],
    category: "Palace",
    city: "Phnom Penh",
    country: "Cambodia",
    countryId: "116",
    tagline: "Golden spires by the river, home of the King.",
    summary:
      "The official residence of the King of Cambodia, built from 1866 beside the meeting of the Tonlé Sap and Mekong rivers. Visitors can walk the gardens, see the Throne Hall from outside, and enter the Silver Pagoda, whose floor is laid with silver tiles.",
    highlights: ["The Throne Hall and its golden spire", "The Silver Pagoda and the Emerald Buddha", "Gardens of the palace compound"],
    media: [
      photo("/images/royal-palace.jpg", "The golden Throne Hall of the Royal Palace in Phnom Penh", "Flickr contributor", "CC BY 2.0", "Le_Palais_Royal_(Phnom_Penh)_(6997773481).jpg"),
      video("aEVBkY53AK4", "Royal Palace & Silver Pagoda", "Mystic Roads"),
    ],
    mapQuery: "Royal Palace, Phnom Penh, Cambodia",
    contact: { address: "Main entrance on Samdech Sothearos Boulevard, between streets 184 and 240, Phnom Penh" },
    sources: [
      { label: "Tourism of Cambodia: Royal Palace", url: "https://www.tourismcambodia.com/travelguides/provinces/phnom-penh/what-to-see/18_royal-palace.htm" },
      { label: "Wikipedia: Royal Palace of Cambodia", url: "https://en.wikipedia.org/wiki/Royal_Palace_of_Cambodia" },
    ],
  },
  {
    id: "tuol-sleng",
    type: "attraction",
    name: "Tuol Sleng Genocide Museum",
    filters: ["attractions", "culture"],
    category: "Museum",
    city: "Phnom Penh",
    country: "Cambodia",
    countryId: "116",
    tagline: "A former school turned S-21 prison: a place of memory.",
    summary:
      "A former high school that the Khmer Rouge turned into Security Prison 21 (S-21) between 1975 and 1979. Today it is a museum and memorial to the victims, with the original buildings, cells and thousands of prisoner photographs. A visit is moving and sobering; take your time.",
    highlights: ["The audio guide, with testimony from survivors", "Prisoner portraits and documents kept by the regime", "Short films shown on weekdays"],
    media: [
      photo("/images/explore/tuolsleng-1.jpg", "Courtyard and buildings of the Tuol Sleng Genocide Museum", "Happolati", "CC BY 4.0", "Tuol-Sleng-2024.JPG"),
      photo("/images/explore/tuolsleng-2.jpg", "Corridor at Tuol Sleng enclosed with barbed wire", "uuonwiki", "CC BY 4.0", "Tuol Sleng Genocide Museum Corridor and barbed wire.jpg"),
      photo("/images/explore/tuolsleng-3.jpg", "The former school buildings around the lawn at Tuol Sleng", "Adam Jones", "CC BY-SA 3.0", "Tuol Sleng - S21 - Phnom Penh - 01.JPG"),
      video("3tlnJ-PFu68", "Tuol Sleng Genocide Museum S-21 tour", "s34n Travels"),
    ],
    mapQuery: "Tuol Sleng Genocide Museum, Phnom Penh",
    price: "$",
    hours: {
      timeZone: "Asia/Phnom_Penh",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "08:00", close: "17:00" }],
      lines: ["Every day, including public holidays: 8:00 AM – 5:00 PM"],
      source: { label: "Tuol Sleng Genocide Museum (official)", url: "https://tuolsleng.gov.kh/en/" },
    },
    tickets: {
      items: [
        { label: "International visitor, adult (18+)", price: "US$5" },
        { label: "International visitor, age 10–17", price: "US$3" },
        { label: "Under 10", price: "Free" },
        { label: "Cambodian visitors", price: "Free" },
        { label: "Audio guide (non-Cambodian)", price: "US$5" },
      ],
      note: "Cash only, in riel or US dollars. ID needed for child prices.",
      source: { label: "Tuol Sleng Genocide Museum (official)", url: "https://tuolsleng.gov.kh/en/" },
    },
    contact: {
      address: "St. 113, Boeung Keng Kang III, Phnom Penh",
      phone: ["077 252 121"],
      email: "info@tuolsleng.gov.kh",
      website: "https://tuolsleng.gov.kh/en/",
    },
    sources: [{ label: "Tuol Sleng Genocide Museum (official)", url: "https://tuolsleng.gov.kh/en/" }],
  },
  {
    id: "phare-circus",
    type: "attraction",
    name: "Phare, The Cambodian Circus",
    filters: ["culture"],
    category: "Live show",
    city: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "Acrobatics, theatre and live music under a big top.",
    summary:
      "A one-hour modern circus show telling Cambodian stories through acrobatics, theatre, dance and live music, performed by artists trained at the Phare Ponleu Selpak arts school in Battambang. Street food, drinks and pre-show entertainment start from 5:30 PM.",
    highlights: ["Nightly show at 8:00 PM", "Seasonal 5:00 PM matinee on Wed, Fri and Sun (November 2026 – March 2027)", "Cambodian street food before the show"],
    media: [
      video("grfyuX2gFJI", "Phare, The Cambodian Circus", "First Step Pictures"),
      video("cW1knA24eVQ", "Phare performance in Siem Reap", "arc travels"),
    ],
    mapQuery: "Phare The Cambodian Circus, Siem Reap",
    price: "$$",
    hours: {
      timeZone: "Asia/Phnom_Penh",
      lines: [
        "Show: 8:00 PM nightly, year-round (about 1 hour)",
        "Street food, drinks and pre-show entertainment from 5:30 PM",
        "Matinee: 5:00 PM on Wednesdays, Fridays and Sundays, November 2026 – March 2027",
      ],
      source: { label: "Phare Circus (official)", url: "https://pharecircus.org/" },
    },
    tickets: {
      items: [
        { label: "Section A (reserved), adult 12+", price: "US$38" },
        { label: "Section A, child 5–11", price: "US$18" },
        { label: "Section B, adult 12+", price: "US$28" },
        { label: "Section B, child 5–11", price: "US$15" },
        { label: "Section C (side seats), adult 12+", price: "US$18" },
        { label: "Section C, child 5–11", price: "US$10" },
      ],
      bookingUrl: "https://pharecircus.org/tickets/",
      source: { label: "Phare Circus tickets (official)", url: "https://pharecircus.org/tickets/" },
    },
    contact: {
      address: "Intersection of Ring Road and Sok San Road, Siem Reap",
      phone: ["+855 92 225 320", "+855 15 499 480"],
      email: "ticketing@pharecircus.org",
      website: "https://pharecircus.org/",
    },
    sources: [
      { label: "Phare Circus (official)", url: "https://pharecircus.org/" },
      { label: "Phare Circus tickets (official)", url: "https://pharecircus.org/tickets/" },
    ],
  },
  {
    id: "phnom-kulen",
    type: "attraction",
    name: "Phnom Kulen National Park",
    filters: ["nature", "culture"],
    category: "National park",
    city: "Svay Leu District",
    province: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "Sacred mountain, waterfalls and a giant reclining Buddha.",
    summary:
      "A national park (established 1993) on a sandstone plateau about 48 km from Siem Reap town. It is a sacred site where the Khmer Empire was proclaimed in 802, with two waterfalls popular for swimming and the 16th-century Preah Ang Thom monastery.",
    highlights: [
      "Two waterfalls: the first 4–5 m tall, the second 15–20 m",
      "Preah Ang Thom, home to Cambodia's largest reclining Buddha",
      "Lingas carved into the riverbed",
    ],
    media: [
      photo("/images/phnom-kulen.jpg", "Waterfall in the forest on Phnom Kulen", "Flickr contributor", "CC BY 2.0", "PhnomKulen.jpg"),
      video("lSgVxPxlonA", "Phnom Kulen: 1000 Lingas, reclining Buddha, waterfall", "Trekkerpedia"),
    ],
    mapQuery: "Phnom Kulen National Park, Cambodia",
    sources: [
      { label: "Wikipedia: Phnom Kulen National Park", url: "https://en.wikipedia.org/wiki/Phnom_Kulen_National_Park" },
      { label: "Wikipedia: Phnom Kulen", url: "https://en.wikipedia.org/wiki/Phnom_Kulen" },
    ],
  },
  {
    id: "bamboo-train",
    type: "attraction",
    name: "Bamboo Train (Norry)",
    filters: ["gems"],
    category: "Local experience",
    city: "Banan District",
    province: "Battambang",
    country: "Cambodia",
    countryId: "116",
    tagline: "A bamboo platform rattling along a country rail line.",
    summary:
      "Norries are bamboo platforms on two axles, once used by villagers to move goods along the railway. When regular trains returned in 2017, the tourist ride was rebuilt near Phnom Banan, more than 20 km from Battambang town: a 4 km line from the foot of the hill to Chhoeuteal commune.",
    highlights: ["A breezy ride through rice fields", "Combine with the hilltop temple of Phnom Banan", "Platforms are lifted off the track when two meet"],
    media: [
      photo("/images/bamboo-train.jpg", "A bamboo train platform being set on the rails", "Henry Flower", "CC BY-SA 3.0", "Norrydisassembled01.JPG"),
      video("r_Y0xt4OMV0", "The bamboo train in Battambang", "Davud Akhundzada"),
    ],
    mapQuery: "Bamboo Train Phnom Banan, Battambang",
    sources: [{ label: "Wikipedia: Norry (bamboo train)", url: "https://en.wikipedia.org/wiki/Norry" }],
  },
  {
    id: "bou-sra",
    type: "attraction",
    name: "Bou Sra Waterfall",
    filters: ["nature", "gems"],
    category: "Waterfall",
    city: "Pech Chreada District",
    province: "Mondulkiri",
    country: "Cambodia",
    countryId: "116",
    tagline: "Two-tier falls in the green hills of the east.",
    summary:
      "One of Cambodia's best-known waterfalls, dropping in two tiers through the forest of Mondulkiri, the country's cool, hilly eastern province. It is fullest in the rainy season.",
    highlights: ["The two drops of the falls", "Forest and pine-covered hills on the drive", "Cooler air than the lowlands"],
    media: [
      photo("/images/bou-sra.jpg", "Bou Sra waterfall dropping through the forest", "Dtfman", "CC BY-SA 3.0", "Bou_Sra_Waterfall,_Mondulkiri,_Cambodia.jpg"),
      video("uubfGJFDZ2s", "Bou Sra Waterfall, Mondulkiri", "Tamkhet"),
    ],
    mapQuery: "Bou Sra Waterfall, Mondulkiri",
    sources: [{ label: "Wikipedia: Mondulkiri province", url: "https://en.wikipedia.org/wiki/Mondulkiri_province" }],
  },
  {
    id: "koh-kong-island",
    type: "attraction",
    name: "Koh Kong Island",
    filters: ["nature", "gems"],
    category: "Island & beach",
    city: "Koh Kong",
    province: "Koh Kong",
    country: "Cambodia",
    countryId: "116",
    tagline: "Cambodia's largest island: quiet sand and jungle.",
    summary:
      "Koh Kong Krao, the largest island in Cambodia, lies off the Koh Kong coast near the Thai border. Its long west-facing beaches are backed by forest, with little development. Boats leave from the Koh Kong mainland.",
    highlights: ["Long, empty beaches", "Clear water and rocky coves", "Boat trips from Koh Kong town"],
    media: [
      photo("/images/koh-kong-island.jpg", "Rocks on a quiet sandy beach on Koh Kong Island, with bungalows in the trees", "Christiane Bender", "CC BY 2.0", "2015_0319_174425_KohKongIsland_Strandidylle.jpg"),
      video("n9Q3wKZDYec", "Koh Kong Krav Island, Cambodia", "VNR Driving Chill"),
    ],
    mapQuery: "Koh Kong Island, Cambodia",
    sources: [{ label: "Wikipedia: Koh Kong Island", url: "https://en.wikipedia.org/wiki/Koh_Kong_Island" }],
  },
  {
    id: "koh-rong-sanloem",
    type: "attraction",
    name: "Koh Rong Sanloem",
    filters: ["nature"],
    category: "Island & beach",
    city: "Koh Rong",
    province: "Preah Sihanouk",
    country: "Cambodia",
    countryId: "116",
    tagline: "White sand bays and glowing plankton at night.",
    summary:
      "An island in the Gulf of Thailand reached by ferry from Sihanoukville. It is known for calm, sheltered bays such as Saracen Bay, clear water and bioluminescent plankton on dark nights.",
    highlights: ["Saracen Bay's long white beach", "Snorkelling in clear water", "Glowing plankton after dark"],
    media: [
      photo("/images/koh-rong-sanloem.jpg", "White sand and clear water on Koh Rong Sanloem", "Wikirictor", "CC BY-SA 3.0", "Koh_Rong_Sanloem_estuary.jpg"),
      video("MXSmXoM1Y3M", "Koh Rong & Koh Rong Sanloem travel guide", "World Wild Hearts"),
    ],
    mapQuery: "Koh Rong Sanloem, Cambodia",
    sources: [{ label: "Wikipedia: Koh Rong Sanloem", url: "https://en.wikipedia.org/wiki/Koh_Rong_Sanloem" }],
  },
  {
    id: "kep-crab-market",
    type: "restaurant",
    name: "Kep Crab Market",
    filters: ["restaurants", "gems"],
    category: "Seafood market",
    cuisine: "Cambodian seafood",
    city: "Kep",
    province: "Kep",
    country: "Cambodia",
    countryId: "116",
    tagline: "Crab from the trap to the wok, by the sea.",
    summary:
      "A seaside market where fishers bring in blue crab and other seafood, with stalls and simple restaurants along the water. Kep is close to Kampot, whose pepper is often cooked with the crab.",
    highlights: ["Crab pulled from bamboo traps in the sea", "Seafood grilled and cooked at the stalls", "Sunset over the Gulf of Thailand"],
    media: [
      photo("/images/explore/kepmarket-1.jpg", "The Kep crab market on the shore, seen from above", "ទឹមស្រីនាង", "CC BY-SA 4.0", "Netural Crab Market kep Province in Camodia.jpg"),
      video("mWazGJ3NeuM", "Eating at the crab market in Kep, Cambodia", "TravelwithChad"),
      video("VXS5xbBy_EE", "We went to a crab market in Kep, Cambodia", "Jack and Gab Explore"),
    ],
    mapQuery: "Kep Crab Market, Kep, Cambodia",
    sources: [{ label: "Wikipedia: Kep (town)", url: "https://en.wikipedia.org/wiki/Kep_(town)" }],
  },
  {
    id: "raffles-le-royal",
    type: "hotel",
    name: "Raffles Hotel Le Royal",
    filters: ["hotels"],
    category: "Heritage hotel",
    city: "Phnom Penh",
    country: "Cambodia",
    countryId: "116",
    tagline: "A 1929 landmark with the famous Elephant Bar.",
    summary:
      "Built in 1929, the hotel reopened as Raffles Hotel Le Royal in 1997 after a careful restoration and extension. Its suites are named after famous guests, among them Charlie Chaplin, Jacqueline Kennedy, Charles de Gaulle and Somerset Maugham.",
    highlights: ["Elephant Bar: happy hour 6–8 PM, live music from 6 PM", "Royal Khmer cuisine at Restaurant Le Royal", "Raffles Spa with traditional Khmer treatments"],
    media: [
      photo("/images/explore/leroyal-1.jpg", "The white colonial façade of Raffles Hotel Le Royal in the morning", "Rlr.marcoms", "CC BY-SA 4.0", "Raffles Hotel Le Royal, Phnom Penh - Morning Facade Shot.jpg"),
      photo("/images/explore/leroyal-2.jpg", "A wing of Raffles Hotel Le Royal behind palm trees", "Henning Blatt", "CC BY-SA 3.0", "LeRoyal PP.jpg"),
      video("1wpSAu-yQ8o", "Raffles Hotel Le Royal, Phnom Penh", "Knight Travel"),
    ],
    mapQuery: "Raffles Hotel Le Royal, Phnom Penh",
    rooms: {
      names: ["Rooms (Deluxe and Premier)", "Suites, individually named after famous past guests"],
      note: "The official page does not list room sizes.",
      source: { label: "Raffles Le Royal: rooms & suites (official)", url: "https://www.raffles.com/phnom-penh/rooms-and-suites/" },
    },
    bookingUrl: "https://permalink.raffles.com/booking/search?client=legacy.raffles&hotelCodes=a5e0&languageCode=en",
    amenities: ["Restaurant Le Royal (Royal and modern Khmer cuisine)", "Le Phnom 1929 (French brasserie)", "Elephant Bar", "Poolside Terrace", "Raffles Spa"],
    contact: {
      address: "92 Rukhak Vithei Daun Penh, Sangkat Wat Phnom, Phnom Penh",
      phone: ["+855 23 981 888"],
      email: "Bookus.phnompenh@raffles.com",
      website: "https://www.raffles.com/phnom-penh/",
    },
    sources: [
      { label: "Raffles Le Royal (official)", url: "https://www.raffles.com/phnom-penh/" },
      { label: "Elephant Bar (official)", url: "https://www.raffles.com/phnom-penh/dining/elephant-bar/" },
    ],
  },
  {
    id: "raffles-grand-hotel-dangkor",
    type: "hotel",
    name: "Raffles Grand Hotel d'Angkor",
    filters: ["hotels"],
    category: "Heritage hotel",
    city: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "Opened in 1932, a short drive from the temples.",
    summary:
      "A grand colonial hotel opened in 1932 in the centre of Siem Reap, surrounded by gardens. Every stay includes a personal butler, available 24 hours.",
    highlights: ["Afternoon tea and evening piano at The Conservatory", "Cambodian royal cuisine at 1932", "Elephant Bar: happy hour 4–6 PM"],
    media: [
      photo("/images/explore/grandangkor-2.jpg", "The white façade and gardens of Raffles Grand Hotel d'Angkor", "Boubloub", "CC BY-SA 4.0", "SiemReap GrandHotel.jpg"),
      photo("/images/explore/grandangkor-1.jpg", "Raffles Grand Hotel d'Angkor seen across its lawn", "Christophe95", "CC BY-SA 4.0", "Grand Hotel d'Angkor.jpg"),
      photo("/images/explore/grandangkor-3.jpg", "The front lawn of the Grand Hotel d'Angkor", "Kounosu", "CC BY-SA 3.0", "Grand Hotel dAngkor SiemReap.jpg"),
      video("nfoImB1rSN8", "Raffles Grand Hotel d'Angkor: a quick look", "ThePoshTravelBlog"),
    ],
    mapQuery: "Raffles Grand Hotel d'Angkor, Siem Reap",
    rooms: {
      names: ["State Rooms", "Landmark Room", "Colonial Suite", "Personality Suite", "Landmark Suite", "Raffles Suite", "Royal Villa"],
      note: "The official page does not list room sizes.",
      source: { label: "Raffles Grand Hotel d'Angkor: rooms & suites (official)", url: "https://www.raffles.com/siem-reap/rooms-and-suites/" },
    },
    bookingUrl: "https://permalink.raffles.com/booking/search?client=legacy.raffles&hotelCodes=a5d9&languageCode=en",
    amenities: ["Personal butler, 24 hours", "Cafe d'Angkor (all-day brasserie)", "1932 (Cambodian royal cuisine)", "The Conservatory", "Elephant Bar", "Pool and Poolside Terrace", "Raffles Spa"],
    contact: {
      address: "1 Vithei Charles de Gaulle, Khum Svay Dangkum, Siem Reap",
      phone: ["+855 63 963 888"],
      email: "bookus.siemreap@raffles.com",
      website: "https://www.raffles.com/siem-reap/",
    },
    sources: [
      { label: "Raffles Grand Hotel d'Angkor (official)", url: "https://www.raffles.com/siem-reap/" },
      { label: "Rooms & suites (official)", url: "https://www.raffles.com/siem-reap/rooms-and-suites/" },
    ],
  },

  /* ======================= AROUND THE WORLD ======================= */
  {
    id: "wat-arun",
    type: "attraction",
    name: "Wat Arun",
    filters: ["attractions", "culture"],
    category: "Temple",
    city: "Bangkok",
    country: "Thailand",
    countryId: "764",
    tagline: "The Temple of Dawn, covered in porcelain.",
    summary:
      "A Buddhist temple on the west (Thonburi) bank of the Chao Phraya river. Its central prang (tower) is decorated with pieces of coloured porcelain and seashells, and it glows at sunset when seen from across the river.",
    highlights: ["The steep steps of the central prang", "Porcelain mosaics up close", "Ferry across the river to Wat Pho"],
    media: [
      photo("/images/places/wat-arun.jpg", "The porcelain-covered spire of Wat Arun in Bangkok", "Mastertongapollo", "CC BY-SA 4.0", "เจดีย์ประธานทรงปรางค์วัดอรุณ2.jpg"),
      video("te1yodnMEC4", "Wat Arun, Bangkok: full tour", "TRAVEL THAILAND 4K"),
    ],
    mapQuery: "Wat Arun, Bangkok",
    price: "$",
    tickets: {
      items: [{ label: "Foreign visitors", price: "200 baht" }],
      note: "As of March 2024, according to Wikipedia; the temple's own website could not be reached.",
      source: { label: "Wikipedia: Wat Arun", url: "https://en.wikipedia.org/wiki/Wat_Arun" },
    },
    sources: [{ label: "Wikipedia: Wat Arun", url: "https://en.wikipedia.org/wiki/Wat_Arun" }],
  },
  {
    id: "tsukiji-outer-market",
    type: "restaurant",
    name: "Tsukiji Outer Market",
    filters: ["restaurants", "culture"],
    category: "Food market",
    cuisine: "Japanese: sushi, seafood, street snacks",
    city: "Tokyo",
    country: "Japan",
    countryId: "392",
    tagline: "Tokyo's 'Food Town': sushi, tamagoyaki and fresh fish.",
    summary:
      "The shopping streets that grew up around Tokyo's old wholesale fish market. The auctions have moved away, but hundreds of shops and stalls remain, selling seafood, knives, tea and snacks, with small sushi bars and rice-bowl counters.",
    highlights: ["Sushi and sashimi rice bowls", "Tamagoyaki (sweet rolled omelette) on a stick", "Kitchen knives, tea and dried bonito to take home"],
    media: [
      photo("/images/explore/tsukiji-1.jpg", "Boxes of apples, yuzu and greens with price tags at Tsukiji Outer Market", "ProtoplasmaKid", "CC BY 4.0", "Mercado de pescado de Tokio 01.jpg"),
      photo("/images/explore/tsukiji-4.jpg", "Grilled eel on a stick at Tsukiji", "Gatorfan252525", "CC BY-SA 4.0", "Grilled eel at Tsukiji fish market in Tokyo, Japan in July 2026.jpg"),
      photo("/images/explore/tsukiji-3.jpg", "Peaches wrapped in foam nets for sale at Tsukiji", "ProtoplasmaKid", "CC BY 4.0", "Mercado de pescado de Tokio 05.jpg"),
      video("gNelN6myzXI", "Tsukiji Outer Market food tour", "Daphne Barcelona"),
    ],
    mapQuery: "Tsukiji Outer Market, Tokyo",
    hours: {
      timeZone: "Asia/Tokyo",
      lines: ["Business hours: 9:00 AM – 2:00 PM", "Many shops are closed on Sundays and on some Wednesdays"],
      note: "Each shop sets its own hours; see the market calendar.",
      source: { label: "Tsukiji Outer Market (official)", url: "https://www.tsukiji.or.jp/english/shopping/" },
    },
    contact: { address: "1 minute' walk from Tsukijishijo Station (Toei Oedo Line) or Tsukiji Station (Hibiya Line)", website: "https://www.tsukiji.or.jp/english/" },
    sources: [
      { label: "Tsukiji Outer Market (official)", url: "https://www.tsukiji.or.jp/english/" },
      { label: "Hints for shopping (official)", url: "https://www.tsukiji.or.jp/english/shopping/" },
    ],
  },
  {
    id: "shirakawa-go",
    type: "attraction",
    name: "Shirakawa-go",
    filters: ["gems", "culture"],
    category: "Historic village",
    city: "Shirakawa",
    province: "Gifu",
    country: "Japan",
    countryId: "392",
    tagline: "Steep thatched farmhouses in a mountain valley.",
    summary:
      "A UNESCO World Heritage village of gasshō-zukuri farmhouses, whose steep thatched roofs are built to shed heavy snow. The Wada House, the largest in Ogimachi, is open to visitors.",
    highlights: ["Inside the Wada House", "Winter light-up evenings (2027: 11, 17, 24 and 31 January)", "View over the village from the Shiroyama viewpoint"],
    media: [
      photo("/images/places/shirakawa-go.jpg", "Steep thatched farmhouses in the village of Shirakawa-go", "", "", ""),
      video("250BFPDmJZs", "Shirakawa-go in winter", "Ambient Exploration"),
    ],
    mapQuery: "Ogimachi, Shirakawa-go, Gifu",
    price: "$",
    hours: {
      timeZone: "Asia/Tokyo",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "09:00", close: "17:00" }],
      lines: ["Wada House: 9:00 AM – 5:00 PM, closing days irregular", "Tourist office: 9:00 AM – 5:00 PM"],
      note: "Hours shown are for the Wada House; the village streets are outdoors.",
      source: { label: "Shirakawa-go Tourist Association: Wada House", url: "https://shirakawa-go.gr.jp/en/active/13/" },
    },
    tickets: {
      items: [
        { label: "Wada House, adult (junior high and above)", price: "¥400" },
        { label: "Wada House, primary school child", price: "¥200" },
      ],
      note: "Cash only (revised 1 April 2024). Car parking for the light-up needs a reservation.",
      source: { label: "Shirakawa-go Tourist Association: Wada House", url: "https://shirakawa-go.gr.jp/en/active/13/" },
    },
    contact: {
      address: "Wada House: 997 Ogimachi, Shirakawa-mura, Ono-gun, Gifu",
      phone: ["Tourist office +81 5769 6 1013", "Wada House 05769 6 1058"],
      website: "https://shirakawa-go.gr.jp/en/",
    },
    sources: [
      { label: "Shirakawa-go Tourist Association (official)", url: "https://shirakawa-go.gr.jp/en/" },
      { label: "Wada House (official)", url: "https://shirakawa-go.gr.jp/en/active/13/" },
    ],
  },
  {
    id: "taj-mahal",
    type: "attraction",
    name: "Taj Mahal",
    filters: ["attractions", "culture"],
    category: "Monument",
    city: "Agra",
    province: "Uttar Pradesh",
    country: "India",
    countryId: "356",
    tagline: "White marble mausoleum on the Yamuna.",
    summary:
      "The white marble mausoleum built by the Mughal emperor Shah Jahan in memory of his wife Mumtaz Mahal, completed in the mid-17th century. A UNESCO World Heritage Site, it changes colour with the light from dawn to dusk.",
    highlights: ["Sunrise, when the marble turns pink", "The main mausoleum (separate ticket)", "Gardens and the long reflecting pool"],
    media: [
      photo("/images/places/taj-mahal.jpg", "The white marble Taj Mahal behind its long pool", "Yann; edited by Jim Carter", "CC BY-SA 4.0", "Taj_Mahal_(Edited).jpeg"),
      video("665AHTNpf2o", "Taj Mahal, Agra", "Amazing Places on Our Planet"),
    ],
    mapQuery: "Taj Mahal, Agra",
    price: "$$",
    hours: {
      timeZone: "Asia/Kolkata",
      lines: ["Opens 30 minutes before sunrise, closes 30 minutes before sunset", "Closed on Fridays"],
      source: { label: "Taj Mahal (official): visiting hours", url: "https://www.tajmahal.gov.in/visiting-hours.aspx" },
    },
    tickets: {
      items: [
        { label: "Foreign tourist", price: "₹1,100" },
        { label: "Main mausoleum (extra, all visitors)", price: "₹200" },
        { label: "SAARC / BIMSTEC citizen", price: "₹540" },
        { label: "Indian citizen / OCI", price: "₹50" },
        { label: "Children under 15", price: "Free" },
      ],
      note: "₹50 off per foreigner ticket when bought online.",
      source: { label: "Taj Mahal (official): ticketing", url: "https://www.tajmahal.gov.in/ticketing.aspx" },
    },
    contact: { phone: ["+91 562 2226431", "+91 562 2421204"], email: "info@tajmahal.gov.in", website: "https://www.tajmahal.gov.in/" },
    sources: [
      { label: "Taj Mahal (official): visiting hours", url: "https://www.tajmahal.gov.in/visiting-hours.aspx" },
      { label: "Taj Mahal (official): ticketing", url: "https://www.tajmahal.gov.in/ticketing.aspx" },
    ],
  },
  {
    id: "eiffel-tower",
    type: "attraction",
    name: "Eiffel Tower",
    filters: ["attractions"],
    category: "Landmark",
    city: "Paris",
    country: "France",
    countryId: "250",
    tagline: "Paris from 300 metres up, sparkling after dark.",
    summary:
      "The wrought-iron tower built by Gustave Eiffel's company for the 1889 World's Fair. Lifts and stairs climb to two floors and the summit, with views over the whole city.",
    highlights: ["The summit by lift", "Climbing the stairs to the 2nd floor", "The tower sparkles for a few minutes each hour after dark"],
    media: [
      photo("/images/places/eiffel-tower.jpg", "The Eiffel Tower in Paris", "Benh LIEU SONG", "Public domain", "Tour_Eiffel_Wikimedia_Commons_(cropped).jpg"),
      video("RmnRF_lNDbA", "Eiffel Tower tour", "Luxury Travel Expert"),
    ],
    mapQuery: "Eiffel Tower, Paris",
    price: "$$",
    hours: {
      timeZone: "Europe/Paris",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "09:30", close: "00:00" }],
      lines: ["9:30 AM – midnight (late December 2026)", "Last ascents at 10:45 PM"],
      validUntil: "2026-12-28",
      note: "Hours vary by season; check the official calendar.",
      source: { label: "Eiffel Tower (official): rates & opening times", url: "https://www.toureiffel.paris/en/rates-opening-times" },
    },
    tickets: {
      items: [
        { label: "Lift to the top, adult", price: "€36.70" },
        { label: "Stairs + lift to the top, adult", price: "€28.00" },
        { label: "Lift to 2nd floor, adult", price: "€23.50" },
        { label: "Stairs to 2nd floor, adult", price: "€14.80" },
      ],
      note: "New 2027 prices apply to visits from 11 January 2027.",
      bookingUrl: "https://www.toureiffel.paris/en/rates-opening-times",
      source: { label: "Eiffel Tower (official): rates & opening times", url: "https://www.toureiffel.paris/en/rates-opening-times" },
    },
    contact: { phone: ["+33 8 92 70 12 39 (€0.35/min)"], website: "https://www.toureiffel.paris/en" },
    sources: [
      { label: "Eiffel Tower (official): rates & opening times", url: "https://www.toureiffel.paris/en/rates-opening-times" },
      { label: "Eiffel Tower (official): contact", url: "https://www.toureiffel.paris/en/useful/contact" },
    ],
  },
  {
    id: "cafe-de-flore",
    type: "cafe",
    name: "Café de Flore",
    filters: ["cafes", "culture"],
    category: "Historic café",
    cuisine: "French café: breakfast, croque-monsieur, salads, pastries",
    city: "Paris",
    province: "Saint-Germain-des-Prés",
    country: "France",
    countryId: "250",
    tagline: "Saint-Germain's literary café since the 1880s.",
    summary:
      "One of the oldest cafés in Paris, on the corner of Boulevard Saint-Germain, famous as a meeting place of writers and artists such as Jean-Paul Sartre and Simone de Beauvoir. It gives its name to a literary prize, the Prix de Flore, founded in 1994.",
    highlights: ["The Art Deco room: red benches, mahogany and mirrors", "The pavement terrace on Boulevard Saint-Germain", "Chocolat spécial Flore"],
    media: [
      photo("/images/explore/flore-2.jpg", "The green-covered corner terrace of Café de Flore on Boulevard Saint-Germain", "Dinkum", "CC0", "Café de Flore - Boulevard Saint-Germain.JPG"),
      photo("/images/explore/flore-1.jpg", "Inside Café de Flore: red benches, mirrors and a waiter at work", "Tom Hilton", "CC BY 2.0", "Cafe de Flore, Paris 4 June 2015.jpg"),
      photo("/images/explore/flore-3.jpg", "Café de Flore lit up at night", "Parisecrivain10", "CC BY-SA 3.0", "Cafe de Flore at night.JPG"),
      video("4QeYiwRMp9k", "Café de Flore and Saint-Germain-des-Prés walking tour", "Qazi vlog France"),
    ],
    mapQuery: "Café de Flore, 172 Boulevard Saint-Germain, Paris",
    price: "$$",
    priceRange: "Espresso €5.50 · croque-monsieur €14 · salads €20.50–24.50",
    reservations: "No reservations (\"Pas de réservation\").",
    hours: {
      timeZone: "Europe/Paris",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "07:30", close: "01:30" }],
      lines: ["Open every day: 7:30 AM – 1:30 AM"],
      source: { label: "Café de Flore (official)", url: "https://cafedeflore.fr/" },
    },
    menu: {
      note: "Selected items. Prices in euros include taxes and service (15%). Pastries are not served all day.",
      source: { label: "Café de Flore menu (official PDF)", url: "https://cafedeflore.fr/wp-content/uploads/2026/05/55543_CAFE_FLORE_MENU_FR.pdf" },
      sections: [
        {
          title: "Hot drinks",
          items: [
            { name: "Café expresso spécial Flore", price: "€5.50" },
            { name: "Café crème", price: "€7" },
            { name: "Cappuccino", price: "€9.50" },
            { name: "Chocolat spécial Flore", price: "€10" },
            { name: "Le Thé de Flore", price: "€9" },
          ],
        },
        {
          title: "Breakfast",
          items: [
            { name: "Croissant au beurre", price: "€4" },
            { name: "Pain au chocolat", price: "€4" },
            { name: "Toasts and Échiré butter", price: "€5" },
          ],
        },
        {
          title: "Food",
          items: [
            { name: "Le Flore (croque-monsieur)", price: "€14", detail: "Ham and cheese" },
            { name: "Omelette, plain or with herbs", price: "€14" },
            { name: "Soupe à l'oignon gratinée", price: "€16.50" },
            { name: "Salade Flore", price: "€20.50", detail: "Lettuce, tomato, Emmental, ham, organic egg" },
            { name: "Club sandwich", price: "€22.50" },
          ],
        },
        {
          title: "Desserts & bar",
          items: [
            { name: "Crème brûlée à la vanille", price: "€13" },
            { name: "Tarte Tatin", price: "€15" },
            { name: "Pression Météor Spécial Flore (40 cl)", price: "€11" },
            { name: "Le Flore cocktail", price: "€22", detail: "Champagne, cognac, Grand Marnier, red fruit coulis" },
          ],
        },
      ],
    },
    contact: { address: "172 Boulevard Saint-Germain, 75006 Paris", phone: ["+33 1 45 48 55 26"], website: "https://cafedeflore.fr/" },
    sources: [
      { label: "Café de Flore (official)", url: "https://cafedeflore.fr/" },
      { label: "Café de Flore menu (official PDF)", url: "https://cafedeflore.fr/wp-content/uploads/2026/05/55543_CAFE_FLORE_MENU_FR.pdf" },
    ],
  },
  {
    id: "colosseum",
    type: "attraction",
    name: "Colosseum",
    filters: ["attractions", "culture"],
    category: "Ancient site",
    city: "Rome",
    province: "Lazio",
    country: "Italy",
    countryId: "380",
    tagline: "The great amphitheatre of ancient Rome.",
    summary:
      "The largest amphitheatre ever built, completed in 80 AD under Emperor Titus, where gladiator fights and public shows were held. Tickets also cover the nearby Roman Forum and Palatine Hill.",
    highlights: ["The arena floor and the underground passages (Full Experience tickets)", "The Roman Forum and Palatine Hill next door", "Timed entry: book ahead"],
    media: [
      photo("/images/places/colosseum.jpg", "The Colosseum in Rome", "Wikimedia Commons contributor", "CC BY-SA 4.0", "Colosseo_2020.jpg"),
      video("56tlOtVn40c", "The Colosseum by drone", "Miroslaw (Miro) Dabrowski"),
    ],
    mapQuery: "Colosseum, Rome",
    hours: {
      timeZone: "Europe/Rome",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "08:30", close: "16:30" }],
      lines: ["Winter (25 Oct 2026 – 28 Feb 2027): 8:30 AM – 4:30 PM, last entry 3:30 PM", "Closed 25 December and 1 January"],
      validUntil: "2027-02-28",
      source: { label: "Parco archeologico del Colosseo (official)", url: "https://colosseo.it/en/opening-times-and-tickets/" },
    },
    tickets: {
      items: [],
      note: "Timed entry is compulsory; tickets go on sale 30 days ahead. Prices are shown on the official booking site.",
      bookingUrl: "https://ticketing.colosseo.it/en",
      source: { label: "Parco archeologico del Colosseo (official)", url: "https://colosseo.it/en/opening-times-and-tickets/" },
    },
    contact: { phone: ["+39 06 21115843 (same-day entry problems)"], email: "helpdesk@ticketcolosseo.com", website: "https://colosseo.it/en/" },
    sources: [{ label: "Parco archeologico del Colosseo (official)", url: "https://colosseo.it/en/opening-times-and-tickets/" }],
  },
  {
    id: "caffe-florian",
    type: "cafe",
    name: "Caffè Florian",
    filters: ["cafes", "culture"],
    category: "Historic café",
    cuisine: "Italian café: coffee, pastries, tramezzini, cocktails",
    city: "Venice",
    province: "Veneto",
    country: "Italy",
    countryId: "380",
    tagline: "Coffee under the arcades of St Mark's Square since 1720.",
    summary:
      "Opened in 1720 under the arcades of the Procuratie Nuove on Piazza San Marco, Caffè Florian is one of the oldest cafés in the world. Its small rooms are lined with mirrors, paintings and velvet.",
    highlights: ["The painted and mirrored historic rooms", "Tables on Piazza San Marco", "Venetian sweets and cicchetti"],
    media: [
      photo("/images/explore/florian-3.jpg", "The doorways and tables of Caffè Florian under the arcades", "Giovanni Dall'Orto", "Attribution", "9623 - Venezia - Caffè Florian - Foto Giovanni Dall'Orto, 12-Aug-2007.jpg"),
      photo("/images/explore/florian-2.jpg", "The carved wooden Florian sign above the café window", "Jean-Pierre Dalbéra", "CC BY 2.0", "Le café Florian à Venise (1580599477).jpg"),
      photo("/images/explore/florian-1.jpg", "The arcades of the Procuratie Nuove with Caffè Florian's terrace", "Wolfgang Moroder", "CC BY-SA 3.0", "Procuratie nuove a Venezia dettaglio facciata Caffè Florian.JPG"),
      video("fGiXh6xq01E", "Caffè Florian, Venice (walking tour)", "Walkverse"),
    ],
    mapQuery: "Caffè Florian, Piazza San Marco, Venice",
    reservations: "No reservations. Groups of more than 10 are asked to email first.",
    hours: {
      timeZone: "Europe/Rome",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "09:00", close: "23:00" }],
      lines: [
        "Christmas season (25 Dec 2026 – 6 Jan 2027): 9:00 AM – 11:00 PM",
        "24 December: 9:00 AM – 7:00 PM · 31 December: 9:00 AM – 12:30 AM",
        "Rest of the season: Sun–Thu 9:00 AM – 8:30 PM, Fri–Sat 9:00 AM – 11:00 PM",
      ],
      validUntil: "2027-01-06",
      source: { label: "Caffè Florian (official): contacts", url: "https://caffeflorian.com/contatti/" },
    },
    contact: {
      address: "Piazza San Marco 57, 30124 Venezia",
      phone: ["+39 041 520 56 41"],
      email: "servizi@caffeflorian.com",
      website: "https://www.caffeflorian.com/",
    },
    sources: [
      { label: "Caffè Florian (official): contacts", url: "https://caffeflorian.com/contatti/" },
      { label: "Caffè Florian (official): menu", url: "https://caffeflorian.com/menu/" },
    ],
  },
  {
    id: "yosemite",
    type: "attraction",
    name: "Yosemite National Park",
    filters: ["nature"],
    category: "National park",
    city: "Yosemite",
    province: "California",
    country: "United States",
    countryId: "840",
    tagline: "Granite cliffs, waterfalls and giant sequoias.",
    summary:
      "A national park in California's Sierra Nevada, known for Yosemite Valley's granite walls (El Capitan, Half Dome), high waterfalls and groves of giant sequoias. Some roads close for snow from about November to May or June.",
    highlights: ["Yosemite Valley and El Capitan", "Yosemite Falls", "Mariposa Grove of giant sequoias"],
    media: [
      photo("/images/places/yosemite.jpg", "Granite cliffs above Yosemite Valley", "", "", ""),
      video("3udp8E_aYRk", "Yosemite National Park", "Let's Travel"),
    ],
    mapQuery: "Yosemite Valley, California",
    price: "$$",
    hours: {
      timeZone: "America/Los_Angeles",
      periods: [{ days: [0, 1, 2, 3, 4, 5, 6], open: "00:00", close: "24:00" }],
      lines: ["Open 24 hours a day, 365 days a year", "No reservation needed to enter in 2026"],
      note: "Some roads close for snow, roughly November to May or June.",
      source: { label: "NPS: hours", url: "https://www.nps.gov/yose/planyourvisit/hours.htm" },
    },
    tickets: {
      items: [
        { label: "Private vehicle (7 days)", price: "US$35" },
        { label: "Per person on foot or bicycle (7 days)", price: "US$20" },
        { label: "Non-resident fee, age 16+ (in addition)", price: "US$100" },
        { label: "Age 15 and under", price: "Free" },
      ],
      note: "Cash is not accepted.",
      source: { label: "NPS: fees & passes", url: "https://www.nps.gov/yose/planyourvisit/fees.htm" },
    },
    contact: { phone: ["+1 209 372 0200"], website: "https://www.nps.gov/yose/" },
    sources: [
      { label: "NPS: fees & passes", url: "https://www.nps.gov/yose/planyourvisit/fees.htm" },
      { label: "NPS: hours", url: "https://www.nps.gov/yose/planyourvisit/hours.htm" },
      { label: "NPS: contacts", url: "https://www.nps.gov/yose/contacts.htm" },
    ],
  },
];

export const explorePlacesById = new Map(explorePlaces.map((p) => [p.id, p]));

/** The photo for a card: the first photo, or the first video's YouTube thumbnail. */
export function coverOf(place: ExplorePlace): { src: string; alt: string } {
  const first = place.media.find((m) => m.type === "photo") as PhotoMedia | undefined;
  if (first) return { src: first.src, alt: first.alt };
  const v = place.media[0] as VideoMedia;
  return { src: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, alt: `Still from a video of ${place.name}` };
}

export const firstVideo = (place: ExplorePlace) => place.media.find((m): m is VideoMedia => m.type === "video");

/** The "City / province" filter value: the province in Cambodia, the city elsewhere. */
export const areaOf = (place: ExplorePlace) => (place.countryId === "116" ? (place.province ?? place.city) : place.city);
