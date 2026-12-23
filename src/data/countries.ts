/* =============================================================
   COUNTRIES DATA (world map in the hero)
   Countries listed here are highlighted on the map, show a
   photo on hover, and open a details panel on click.
   Any other country shows its name only + a "no guide yet" panel.

   `id` must match the ISO 3166 numeric code used by the map
   data (world-atlas), e.g. Cambodia = "116". Keep the leading 0s.
   `marker` is [longitude, latitude] for the dot drawn on the map.
   `image` is the small photo (hover card + panel);
   `backdrop` is the large photo used as the hero background.
   `places` are dots shown when the map zooms in on the country:
   "icon" = famous sight, "gem" = hidden gem. `at` is [longitude, latitude].
   `image` (optional) is the photo shown when the place is hovered/tapped.
   ============================================================= */
import type { Country } from "@/types";

export const countries: Country[] = [
  /* ---------- Asia ---------- */
  {
    id: "116",
    marker: [104.92, 11.56], // Phnom Penh
    name: "Cambodia",
    image: "/images/angkor-wat.jpg",
    imageAlt: "Angkor Wat reflected in a lotus pond",
    backdrop: "/images/angkor-wat-golden.jpg",
    tagline: "Angkor temples, islands and river towns",
    summary:
      "Home of Angkor Wat, the world's largest religious monument. Pair the temples of Siem Reap with the riverside capital and the quiet south coast.",
    capital: "Phnom Penh",
    language: "Khmer",
    currency: "Riel (US dollars widely accepted)",
    bestTime: "November to March",
    places: [
      { name: "Angkor Wat", kind: "icon", image: "/images/angkor-wat.jpg", at: [103.87, 13.41] },
      { name: "Royal Palace", kind: "icon", image: "/images/royal-palace.jpg", at: [104.93, 11.56] },
      { name: "Koh Rong Sanloem", kind: "gem", image: "/images/koh-rong-sanloem.jpg", at: [103.3, 10.58] },
      { name: "Bokor Mountain", kind: "gem", image: "/images/bokor.jpg", at: [104.02, 10.62] },
      { name: "Bamboo Train", kind: "gem", image: "/images/bamboo-train.jpg", at: [103.2, 13.1] },
      { name: "Bou Sra Waterfall", kind: "gem", image: "/images/bou-sra.jpg", at: [107.42, 12.78] },
    ],
  },
  {
    id: "764",
    marker: [100.49, 13.74], // Bangkok
    name: "Thailand",
    image: "/images/countries/thailand.jpg",
    imageAlt: "The central spire of Wat Arun in Bangkok",
    backdrop: "/images/countries/large/thailand.jpg",
    tagline: "Temples, street food and islands",
    summary:
      "Bangkok's temples and markets, the old cities of the north, and hundreds of islands in the Andaman Sea and the Gulf.",
    capital: "Bangkok",
    language: "Thai",
    currency: "Baht",
    bestTime: "November to March",
    places: [
      { name: "Wat Arun", kind: "icon", image: "/images/places/wat-arun.jpg", at: [100.49, 13.74] },
      { name: "Chiang Mai", kind: "icon", image: "/images/places/doi-suthep.jpg", at: [98.99, 18.79] },
      { name: "Krabi", kind: "icon", image: "/images/places/railay-beach.jpg", at: [98.91, 8.09] },
      { name: "Pai", kind: "gem", image: "/images/places/pai.jpg", at: [98.44, 19.36] },
      { name: "Sukhothai", kind: "gem", image: "/images/places/sukhothai.jpg", at: [99.7, 17.02] },
      { name: "Khao Sok", kind: "gem", image: "/images/places/khao-sok.jpg", at: [98.53, 8.91] },
    ],
  },
  {
    id: "704",
    marker: [107.08, 20.91], // Ha Long Bay
    name: "Vietnam",
    image: "/images/countries/vietnam.jpg",
    imageAlt: "Limestone islands rising from the water in Ha Long Bay",
    backdrop: "/images/countries/large/vietnam.jpg",
    tagline: "Limestone bays and lantern towns",
    summary:
      "A long coastline from the karst bays of the north to the Mekong Delta in the south, with Hoi An's old town in between.",
    capital: "Hanoi",
    language: "Vietnamese",
    currency: "Dong",
    bestTime: "February to April",
    places: [
      { name: "Ha Long Bay", kind: "icon", image: "/images/places/ha-long-bay.jpg", at: [107.08, 20.91] },
      { name: "Hoi An", kind: "icon", image: "/images/places/hoi-an.jpg", at: [108.33, 15.88] },
      { name: "Mekong Delta", kind: "icon", image: "/images/places/mekong-delta.jpg", at: [105.78, 10.03] },
      { name: "Ha Giang", kind: "gem", image: "/images/places/ha-giang.jpg", at: [104.98, 22.82] },
      { name: "Phong Nha", kind: "gem", image: "/images/places/phong-nha.jpg", at: [106.28, 17.59] },
    ],
  },
  {
    id: "418",
    marker: [102.14, 19.89], // Luang Prabang
    name: "Laos",
    image: "/images/countries/laos.jpg",
    imageAlt: "Golden stupa on Mount Phousi above Luang Prabang",
    backdrop: "/images/countries/large/laos.jpg",
    tagline: "Slow rivers and golden stupas",
    summary:
      "A quiet country on the Mekong. Watch the morning alms round in Luang Prabang and swim under the Kuang Si falls.",
    capital: "Vientiane",
    language: "Lao",
    currency: "Kip",
    bestTime: "November to March",
    places: [
      { name: "Luang Prabang", kind: "icon", image: "/images/places/luang-prabang.jpg", at: [102.14, 19.89] },
      { name: "Vang Vieng", kind: "icon", image: "/images/places/vang-vieng.jpg", at: [102.45, 18.92] },
      { name: "Plain of Jars", kind: "gem", image: "/images/places/plain-of-jars.jpg", at: [103.15, 19.43] },
      { name: "4,000 Islands", kind: "gem", image: "/images/places/4-000-islands.jpg", at: [105.92, 14.0] },
    ],
  },
  {
    id: "392",
    marker: [138.73, 35.36], // Mount Fuji
    name: "Japan",
    image: "/images/countries/japan.jpg",
    imageAlt: "Snow-capped Mount Fuji seen from Ōwakudani",
    backdrop: "/images/countries/large/japan.jpg",
    tagline: "Mount Fuji, shrines and bullet trains",
    summary:
      "Neon Tokyo, the old temples of Kyoto and hot springs in the mountains, all linked by fast, punctual trains.",
    capital: "Tokyo",
    language: "Japanese",
    currency: "Yen",
    bestTime: "March to May, October to November",
    places: [
      { name: "Tokyo", kind: "icon", image: "/images/places/tokyo.jpg", at: [139.69, 35.69] },
      { name: "Kyoto", kind: "icon", image: "/images/places/kyoto.jpg", at: [135.77, 35.01] },
      { name: "Mount Fuji", kind: "icon", image: "/images/places/mount-fuji.jpg", at: [138.73, 35.36] },
      { name: "Shirakawa-go", kind: "gem", image: "/images/places/shirakawa-go.jpg", at: [136.91, 36.26] },
      { name: "Yakushima", kind: "gem", image: "/images/places/yakushima.jpg", at: [130.53, 30.34] },
    ],
  },
  {
    id: "356",
    marker: [78.04, 27.17], // Agra
    name: "India",
    image: "/images/countries/india.jpg",
    imageAlt: "The white marble Taj Mahal in Agra",
    backdrop: "/images/countries/large/india.jpg",
    tagline: "The Taj Mahal and a thousand cuisines",
    summary:
      "From the Taj Mahal and the forts of Rajasthan to the backwaters of Kerala, every region has its own food and festivals.",
    capital: "New Delhi",
    language: "Hindi, English and many more",
    currency: "Indian rupee",
    bestTime: "October to March",
    places: [
      { name: "Taj Mahal", kind: "icon", image: "/images/places/taj-mahal.jpg", at: [78.04, 27.17] },
      { name: "Jaipur", kind: "icon", image: "/images/places/jaipur.jpg", at: [75.79, 26.91] },
      { name: "Kerala backwaters", kind: "icon", image: "/images/places/kerala-backwaters.jpg", at: [76.34, 9.5] },
      { name: "Hampi", kind: "gem", image: "/images/places/hampi.jpg", at: [76.46, 15.33] },
      { name: "Spiti Valley", kind: "gem", image: "/images/places/spiti-valley.jpg", at: [78.03, 32.25] },
    ],
  },

  /* ---------- Europe ---------- */
  {
    id: "250",
    marker: [2.35, 48.86], // Paris
    name: "France",
    image: "/images/countries/france.jpg",
    imageAlt: "The Eiffel Tower in Paris",
    backdrop: "/images/countries/large/france.jpg",
    tagline: "Paris, vineyards and the Riviera",
    summary:
      "Museums and cafés in Paris, castles along the Loire, and the beaches and hill villages of the south.",
    capital: "Paris",
    language: "French",
    currency: "Euro",
    bestTime: "April to June, September to October",
    places: [
      { name: "Eiffel Tower", kind: "icon", image: "/images/places/eiffel-tower.jpg", at: [2.29, 48.86] },
      { name: "Mont-Saint-Michel", kind: "icon", image: "/images/places/mont-saint-michel.jpg", at: [-1.51, 48.64] },
      { name: "Nice", kind: "icon", image: "/images/places/nice.jpg", at: [7.26, 43.7] },
      { name: "Loire Valley", kind: "gem", image: "/images/places/loire-valley.jpg", at: [1.52, 47.62] },
      { name: "Gorges du Verdon", kind: "gem", image: "/images/places/gorges-du-verdon.jpg", at: [6.33, 43.75] },
    ],
  },
  {
    id: "380",
    marker: [12.49, 41.89], // Rome
    name: "Italy",
    image: "/images/countries/italy.jpg",
    imageAlt: "The Colosseum in Rome",
    backdrop: "/images/countries/large/italy.jpg",
    tagline: "Ancient Rome and coastal villages",
    summary:
      "Walk through ancient Rome, see the art of Florence and Venice, and eat your way down to the Amalfi Coast.",
    capital: "Rome",
    language: "Italian",
    currency: "Euro",
    bestTime: "April to June, September to October",
    places: [
      { name: "Colosseum", kind: "icon", image: "/images/places/colosseum.jpg", at: [12.49, 41.89] },
      { name: "Venice", kind: "icon", image: "/images/places/venice.jpg", at: [12.33, 45.44] },
      { name: "Amalfi Coast", kind: "icon", image: "/images/places/amalfi-coast.jpg", at: [14.6, 40.63] },
      { name: "Matera", kind: "gem", image: "/images/places/matera.jpg", at: [16.6, 40.67] },
      { name: "Dolomites", kind: "gem", image: "/images/places/dolomites.jpg", at: [11.85, 46.41] },
    ],
  },

  /* ---------- Africa ---------- */
  {
    id: "818",
    marker: [31.13, 29.98], // Giza
    name: "Egypt",
    image: "/images/countries/egypt.jpg",
    imageAlt: "The pyramids of Giza in the desert",
    backdrop: "/images/countries/large/egypt.jpg",
    tagline: "Pyramids and the Nile",
    summary:
      "Stand beside the pyramids of Giza, then sail the Nile to the temples of Luxor and Aswan.",
    capital: "Cairo",
    language: "Arabic",
    currency: "Egyptian pound",
    bestTime: "October to April",
    places: [
      { name: "Pyramids of Giza", kind: "icon", image: "/images/places/pyramids-of-giza.jpg", at: [31.13, 29.98] },
      { name: "Luxor", kind: "icon", image: "/images/places/luxor.jpg", at: [32.64, 25.69] },
      { name: "Abu Simbel", kind: "icon", image: "/images/places/abu-simbel.jpg", at: [31.63, 22.34] },
      { name: "Siwa Oasis", kind: "gem", image: "/images/places/siwa-oasis.jpg", at: [25.52, 29.2] },
      { name: "White Desert", kind: "gem", image: "/images/places/white-desert.jpg", at: [27.95, 27.37] },
    ],
  },

  /* ---------- Americas ---------- */
  {
    id: "840",
    marker: [-112.11, 36.1], // Grand Canyon
    name: "United States",
    image: "/images/countries/usa.jpg",
    imageAlt: "The Colorado River winding through the Grand Canyon",
    backdrop: "/images/countries/large/usa.jpg",
    tagline: "National parks and big cities",
    summary:
      "Road-trip between national parks like the Grand Canyon and Yosemite, with New York and San Francisco on either coast.",
    capital: "Washington, D.C.",
    language: "English",
    currency: "US dollar",
    bestTime: "April to June, September to October",
    places: [
      { name: "Grand Canyon", kind: "icon", image: "/images/places/grand-canyon.jpg", at: [-112.11, 36.1] },
      { name: "New York City", kind: "icon", image: "/images/places/new-york-city.jpg", at: [-74.0, 40.71] },
      { name: "Yosemite", kind: "icon", image: "/images/places/yosemite.jpg", at: [-119.54, 37.87] },
      { name: "Olympic National Park", kind: "gem", image: "/images/places/olympic-national-park.jpg", at: [-123.6, 47.8] },
      { name: "Great Smoky Mountains", kind: "gem", image: "/images/places/great-smoky-mountains.jpg", at: [-83.51, 35.61] },
    ],
  },
  {
    id: "076",
    marker: [-43.21, -22.95], // Rio de Janeiro
    name: "Brazil",
    image: "/images/countries/brazil.jpg",
    imageAlt: "Christ the Redeemer statue above Rio de Janeiro",
    backdrop: "/images/countries/large/brazil.jpg",
    tagline: "Rio, rainforest and waterfalls",
    summary:
      "Beaches and Carnival in Rio de Janeiro, the Amazon rainforest, and the huge Iguaçu Falls on the Argentine border.",
    capital: "Brasília",
    language: "Portuguese",
    currency: "Brazilian real",
    bestTime: "December to March",
    places: [
      { name: "Christ the Redeemer", kind: "icon", image: "/images/places/christ-the-redeemer.jpg", at: [-43.21, -22.95] },
      { name: "Iguaçu Falls", kind: "icon", image: "/images/places/iguacu-falls.jpg", at: [-54.44, -25.69] },
      { name: "Amazon (Manaus)", kind: "icon", image: "/images/places/amazon.jpg", at: [-60.02, -3.12] },
      { name: "Lençóis Maranhenses", kind: "gem", image: "/images/places/lencois-maranhenses.jpg", at: [-43.12, -2.49] },
      { name: "Chapada Diamantina", kind: "gem", image: "/images/places/chapada-diamantina.jpg", at: [-41.4, -12.6] },
    ],
  },
  {
    id: "604",
    marker: [-72.55, -13.16], // Machu Picchu
    name: "Peru",
    image: "/images/countries/peru.jpg",
    imageAlt: "The ruins of Machu Picchu on a mountain ridge",
    backdrop: "/images/countries/large/peru.jpg",
    tagline: "Machu Picchu and the Andes",
    summary:
      "Hike to Machu Picchu through the Sacred Valley, then eat in Lima, one of South America's great food cities.",
    capital: "Lima",
    language: "Spanish and Quechua",
    currency: "Sol",
    bestTime: "May to September",
    places: [
      { name: "Machu Picchu", kind: "icon", image: "/images/places/machu-picchu.jpg", at: [-72.55, -13.16] },
      { name: "Lake Titicaca", kind: "icon", image: "/images/places/lake-titicaca.jpg", at: [-69.6, -15.8] },
      { name: "Colca Canyon", kind: "gem", image: "/images/places/colca-canyon.jpg", at: [-71.9, -15.6] },
      { name: "Huacachina", kind: "gem", image: "/images/places/huacachina.jpg", at: [-75.76, -14.09] },
    ],
  },

  /* ---------- Oceania ---------- */
  {
    id: "036",
    marker: [151.21, -33.86], // Sydney
    name: "Australia",
    image: "/images/countries/australia.jpg",
    imageAlt: "The Sydney Opera House by the harbour",
    backdrop: "/images/countries/large/australia.jpg",
    tagline: "Reefs, outback and harbour cities",
    summary:
      "Sydney's harbour, snorkelling on the Great Barrier Reef and the red rock of Uluru in the outback.",
    capital: "Canberra",
    language: "English",
    currency: "Australian dollar",
    bestTime: "September to November, March to May",
    places: [
      { name: "Sydney Opera House", kind: "icon", image: "/images/places/sydney-opera-house.jpg", at: [151.21, -33.86] },
      { name: "Great Barrier Reef", kind: "icon", image: "/images/places/whitsunday-islands.jpg", at: [145.77, -16.92] },
      { name: "Uluru", kind: "icon", image: "/images/places/uluru.jpg", at: [131.04, -25.34] },
      { name: "Kangaroo Island", kind: "gem", image: "/images/places/kangaroo-island.jpg", at: [137.2, -35.8] },
      { name: "Cradle Mountain", kind: "gem", image: "/images/places/cradle-mountain.jpg", at: [145.95, -41.68] },
    ],
  },
];

/* Quick lookup by map id, e.g. countriesById.get("116") */
export const countriesById = new Map(countries.map((c) => [c.id, c]));
