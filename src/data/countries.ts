/* =============================================================
   COUNTRIES DATA (world map in the hero)
   Countries listed here are highlighted on the map, show a
   photo on hover, and open a details panel on click.
   Any other country shows its name only + a "no guide yet" panel.

   `id` must match the ISO 3166 numeric code used by the map
   data (world-atlas), e.g. Cambodia = "116". Keep the leading 0s.
   `marker` is [longitude, latitude] for the dot drawn on the map.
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
    tagline: "Angkor temples, islands and river towns",
    summary:
      "Home of Angkor Wat, the world's largest religious monument. Pair the temples of Siem Reap with the riverside capital and the quiet south coast.",
    capital: "Phnom Penh",
    language: "Khmer",
    currency: "Riel (US dollars widely accepted)",
    bestTime: "November to March",
    highlights: ["Angkor Wat", "Royal Palace", "Kep and Kampot"],
  },
  {
    id: "764",
    marker: [100.49, 13.74], // Bangkok
    name: "Thailand",
    image: "/images/countries/thailand.jpg",
    imageAlt: "The central spire of Wat Arun in Bangkok",
    tagline: "Temples, street food and islands",
    summary:
      "Bangkok's temples and markets, the old cities of the north, and hundreds of islands in the Andaman Sea and the Gulf.",
    capital: "Bangkok",
    language: "Thai",
    currency: "Baht",
    bestTime: "November to March",
    highlights: ["Wat Arun", "Chiang Mai", "Krabi"],
  },
  {
    id: "704",
    marker: [107.08, 20.91], // Ha Long Bay
    name: "Vietnam",
    image: "/images/countries/vietnam.jpg",
    imageAlt: "Limestone islands rising from the water in Ha Long Bay",
    tagline: "Limestone bays and lantern towns",
    summary:
      "A long coastline from the karst bays of the north to the Mekong Delta in the south, with Hoi An's old town in between.",
    capital: "Hanoi",
    language: "Vietnamese",
    currency: "Dong",
    bestTime: "February to April",
    highlights: ["Ha Long Bay", "Hoi An", "Mekong Delta"],
  },
  {
    id: "418",
    marker: [102.14, 19.89], // Luang Prabang
    name: "Laos",
    image: "/images/countries/laos.jpg",
    imageAlt: "Golden stupa on Mount Phousi above Luang Prabang",
    tagline: "Slow rivers and golden stupas",
    summary:
      "A quiet country on the Mekong. Watch the morning alms round in Luang Prabang and swim under the Kuang Si falls.",
    capital: "Vientiane",
    language: "Lao",
    currency: "Kip",
    bestTime: "November to March",
    highlights: ["Luang Prabang", "Kuang Si Falls", "Vang Vieng"],
  },
  {
    id: "392",
    marker: [138.73, 35.36], // Mount Fuji
    name: "Japan",
    image: "/images/countries/japan.jpg",
    imageAlt: "Snow-capped Mount Fuji seen from Ōwakudani",
    tagline: "Mount Fuji, shrines and bullet trains",
    summary:
      "Neon Tokyo, the old temples of Kyoto and hot springs in the mountains, all linked by fast, punctual trains.",
    capital: "Tokyo",
    language: "Japanese",
    currency: "Yen",
    bestTime: "March to May, October to November",
    highlights: ["Mount Fuji", "Kyoto", "Tokyo"],
  },
  {
    id: "356",
    marker: [78.04, 27.17], // Agra
    name: "India",
    image: "/images/countries/india.jpg",
    imageAlt: "The white marble Taj Mahal in Agra",
    tagline: "The Taj Mahal and a thousand cuisines",
    summary:
      "From the Taj Mahal and the forts of Rajasthan to the backwaters of Kerala, every region has its own food and festivals.",
    capital: "New Delhi",
    language: "Hindi, English and many more",
    currency: "Indian rupee",
    bestTime: "October to March",
    highlights: ["Taj Mahal", "Jaipur", "Kerala"],
  },

  /* ---------- Europe ---------- */
  {
    id: "250",
    marker: [2.35, 48.86], // Paris
    name: "France",
    image: "/images/countries/france.jpg",
    imageAlt: "The Eiffel Tower in Paris",
    tagline: "Paris, vineyards and the Riviera",
    summary:
      "Museums and cafés in Paris, castles along the Loire, and the beaches and hill villages of the south.",
    capital: "Paris",
    language: "French",
    currency: "Euro",
    bestTime: "April to June, September to October",
    highlights: ["Eiffel Tower", "Loire Valley", "Nice"],
  },
  {
    id: "380",
    marker: [12.49, 41.89], // Rome
    name: "Italy",
    image: "/images/countries/italy.jpg",
    imageAlt: "The Colosseum in Rome",
    tagline: "Ancient Rome and coastal villages",
    summary:
      "Walk through ancient Rome, see the art of Florence and Venice, and eat your way down to the Amalfi Coast.",
    capital: "Rome",
    language: "Italian",
    currency: "Euro",
    bestTime: "April to June, September to October",
    highlights: ["Colosseum", "Venice", "Amalfi Coast"],
  },

  /* ---------- Africa ---------- */
  {
    id: "818",
    marker: [31.13, 29.98], // Giza
    name: "Egypt",
    image: "/images/countries/egypt.jpg",
    imageAlt: "The pyramids of Giza in the desert",
    tagline: "Pyramids and the Nile",
    summary:
      "Stand beside the pyramids of Giza, then sail the Nile to the temples of Luxor and Aswan.",
    capital: "Cairo",
    language: "Arabic",
    currency: "Egyptian pound",
    bestTime: "October to April",
    highlights: ["Pyramids of Giza", "Luxor", "Aswan"],
  },

  /* ---------- Americas ---------- */
  {
    id: "840",
    marker: [-112.11, 36.1], // Grand Canyon
    name: "United States",
    image: "/images/countries/usa.jpg",
    imageAlt: "The Colorado River winding through the Grand Canyon",
    tagline: "National parks and big cities",
    summary:
      "Road-trip between national parks like the Grand Canyon and Yosemite, with New York and San Francisco on either coast.",
    capital: "Washington, D.C.",
    language: "English",
    currency: "US dollar",
    bestTime: "April to June, September to October",
    highlights: ["Grand Canyon", "New York City", "Yosemite"],
  },
  {
    id: "076",
    marker: [-43.21, -22.95], // Rio de Janeiro
    name: "Brazil",
    image: "/images/countries/brazil.jpg",
    imageAlt: "Christ the Redeemer statue above Rio de Janeiro",
    tagline: "Rio, rainforest and waterfalls",
    summary:
      "Beaches and Carnival in Rio de Janeiro, the Amazon rainforest, and the huge Iguaçu Falls on the Argentine border.",
    capital: "Brasília",
    language: "Portuguese",
    currency: "Brazilian real",
    bestTime: "December to March",
    highlights: ["Christ the Redeemer", "Iguaçu Falls", "Amazon"],
  },
  {
    id: "604",
    marker: [-72.55, -13.16], // Machu Picchu
    name: "Peru",
    image: "/images/countries/peru.jpg",
    imageAlt: "The ruins of Machu Picchu on a mountain ridge",
    tagline: "Machu Picchu and the Andes",
    summary:
      "Hike to Machu Picchu through the Sacred Valley, then eat in Lima, one of South America's great food cities.",
    capital: "Lima",
    language: "Spanish and Quechua",
    currency: "Sol",
    bestTime: "May to September",
    highlights: ["Machu Picchu", "Cusco", "Lake Titicaca"],
  },

  /* ---------- Oceania ---------- */
  {
    id: "036",
    marker: [151.21, -33.86], // Sydney
    name: "Australia",
    image: "/images/countries/australia.jpg",
    imageAlt: "The Sydney Opera House by the harbour",
    tagline: "Reefs, outback and harbour cities",
    summary:
      "Sydney's harbour, snorkelling on the Great Barrier Reef and the red rock of Uluru in the outback.",
    capital: "Canberra",
    language: "English",
    currency: "Australian dollar",
    bestTime: "September to November, March to May",
    highlights: ["Sydney Opera House", "Great Barrier Reef", "Uluru"],
  },
];

/* Quick lookup by map id, e.g. countriesById.get("116") */
export const countriesById = new Map(countries.map((c) => [c.id, c]));
