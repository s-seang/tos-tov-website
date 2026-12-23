/* =============================================================
   SUGGESTED FOR YOU (the section under the hero)
   Seasonal picks, organised by country, then by province/city.
   - Cambodia is always shown first, whatever the month.
   - Other countries are shown when the current month falls in
     one of their `seasons`; the highest `score` comes first and
     only the top few are shown (see SuggestedForYou.astro).
   - Each country has two rows; each row is a list of groups
     (a province or city) holding destination cards.
   Videos are looked up by `ref` in places.ts (Cambodia) or
   guides.ts (other countries), so they are not repeated here.
   Months are numbered 1 (January) to 12 (December).
   ============================================================= */
import type { SeasonWindow } from "@/lib/seasons";

export interface Destination {
  name: string;
  image: string;
  imageAlt: string;
  tagline: string;
  /** Name of the place in places.ts / guides.ts, to find its video. */
  ref?: string;
}

export interface DestinationGroup {
  /** Province (Cambodia) or city / region (other countries). */
  area: string;
  places: Destination[];
}

export interface SeasonalRow {
  title: string;
  groups: DestinationGroup[];
}

export interface SeasonalCountry {
  /** Same id as the world map (countries.ts). */
  id: string;
  name: string;
  seasons: SeasonWindow[];
  rows: [SeasonalRow, SeasonalRow];
}

/* =============================================================
   CAMBODIA (always first)
   ============================================================= */
export const cambodia: SeasonalCountry = {
  id: "116",
  name: "Cambodia",
  seasons: [
    {
      months: [11, 12, 1, 2],
      score: 3,
      tag: "Dry season",
      why: "Cool, dry and sunny: the best months of the year. Temples are comfortable to explore all day, the sea is calm and the roads to the hills are dry.",
    },
    {
      months: [3, 4, 5],
      score: 2,
      tag: "Hot season",
      why: "Hot and dry. See the temples at sunrise, then cool off on the islands, where the water is at its clearest.",
    },
    {
      months: [6, 7, 8, 9, 10],
      score: 2,
      tag: "Green season",
      why: "Short afternoon rains turn the country green. Waterfalls are full, Mondulkiri is misty and Angkor has the fewest crowds of the year.",
    },
  ],
  rows: [
    {
      title: "Temples & cities",
      groups: [
        {
          area: "Siem Reap",
          places: [
            { name: "Angkor Wat", ref: "Angkor Temples", image: "/images/angkor-wat.jpg", imageAlt: "Angkor Wat's five towers reflected in the pond in front of it", tagline: "The world's largest temple, best at sunrise." },
            { name: "Bayon", ref: "Bayon Temple", image: "/images/bayon.jpg", imageAlt: "Stone towers carved with faces at the Bayon temple", tagline: "216 calm stone faces in Angkor Thom." },
            { name: "Ta Prohm", image: "/images/ta-prohm.jpg", imageAlt: "Tree roots growing over the walls of Ta Prohm", tagline: "Giant tree roots wrapped around the walls." },
            { name: "Banteay Srei", ref: "Banteay Srei", image: "/images/banteay-srei.jpg", imageAlt: "Pink sandstone carvings at Banteay Srei", tagline: "Pink sandstone, the finest carvings of Angkor." },
            { name: "Phnom Kulen", ref: "Phnom Kulen", image: "/images/phnom-kulen.jpg", imageAlt: "Waterfall in the forest on Phnom Kulen", tagline: "A sacred mountain with jungle waterfalls." },
            { name: "Tonlé Sap Lake", ref: "Tonlé Sap Lake", image: "/images/tonle-sap.jpg", imageAlt: "Boat passing floating houses on Tonlé Sap lake", tagline: "Floating villages on the great lake." },
          ],
        },
        {
          area: "Phnom Penh",
          places: [
            { name: "Royal Palace", ref: "Royal Palace", image: "/images/royal-palace.jpg", imageAlt: "The golden Throne Hall of the Royal Palace", tagline: "Golden spires by the riverside." },
          ],
        },
        {
          area: "Battambang",
          places: [
            { name: "Bamboo Train", ref: "Bamboo Train", image: "/images/bamboo-train.jpg", imageAlt: "A bamboo train platform on the rails", tagline: "Rattle through the rice fields on a bamboo cart." },
          ],
        },
      ],
    },
    {
      title: "Coast, islands & highlands",
      groups: [
        {
          area: "Kampot",
          places: [
            { name: "Bokor Mountain", ref: "Bokor Mountain", image: "/images/bokor.jpg", imageAlt: "The old Bokor Palace hotel on Bokor Mountain", tagline: "Cool air, mist and a 1920s hill station." },
          ],
        },
        {
          area: "Kep",
          places: [
            { name: "Kep Beach", ref: "Kep Beach", image: "/images/kep-beach.jpg", imageAlt: "Sandy beach in Kep with forested hills behind", tagline: "Fresh crab with Kampot pepper by the sea." },
          ],
        },
        {
          area: "Koh Kong",
          places: [
            { name: "Koh Kong Island", image: "/images/koh-kong-island.jpg", imageAlt: "Rocks on a quiet sandy beach on Koh Kong Island, with wooden bungalows in the trees", tagline: "Cambodia's biggest island, still wild." },
            { name: "Tatai River", image: "/images/tatai-river.jpg", imageAlt: "The wide Tatai River winding between forested hills", tagline: "Kayak into the Cardamom Mountains." },
          ],
        },
        {
          area: "Preah Sihanouk",
          places: [
            { name: "Koh Rong Sanloem", ref: "Koh Rong Sanloem", image: "/images/koh-rong-sanloem.jpg", imageAlt: "White sand and clear water on Koh Rong Sanloem", tagline: "White sand and glowing plankton at night." },
          ],
        },
        {
          area: "Mondulkiri",
          places: [
            { name: "Bou Sra Waterfall", ref: "Bou Sra Waterfall", image: "/images/bou-sra.jpg", imageAlt: "Bou Sra waterfall dropping through the forest", tagline: "Two-tier falls in the pine-covered hills." },
          ],
        },
      ],
    },
  ],
};

/* =============================================================
   OTHER COUNTRIES (shown by season)
   ============================================================= */
export const seasonalCountries: SeasonalCountry[] = [
  /* ---------- Thailand ---------- */
  {
    id: "764",
    name: "Thailand",
    seasons: [
      { months: [11, 12, 1, 2], score: 3, tag: "Cool season", why: "Thailand's cool, dry season: calm turquoise sea on the Andaman coast and fresh, misty mornings in the northern hills." },
      { months: [3], score: 1, tag: "Dry season", why: "Still dry before the hot months: a good last chance for the islands and the temples of the north." },
    ],
    rows: [
      {
        title: "The north",
        groups: [
          { area: "Chiang Mai", places: [{ name: "Doi Suthep", ref: "Chiang Mai", image: "/images/places/doi-suthep.jpg", imageAlt: "The golden chedi of Wat Phra That Doi Suthep", tagline: "A golden temple above the old city." }] },
          { area: "Mae Hong Son", places: [{ name: "Pai", ref: "Pai", image: "/images/places/pai.jpg", imageAlt: "Swimmers in a rock pool below a waterfall near Pai", tagline: "Hot springs, canyons and mountain mist." }] },
          { area: "Sukhothai", places: [{ name: "Sukhothai Historical Park", ref: "Sukhothai", image: "/images/places/sukhothai.jpg", imageAlt: "The giant seated Buddha at Wat Si Chum", tagline: "Cycle between lotus ponds and old Buddhas." }] },
        ],
      },
      {
        title: "Bangkok & the south",
        groups: [
          { area: "Bangkok", places: [{ name: "Wat Arun", ref: "Wat Arun", image: "/images/places/wat-arun.jpg", imageAlt: "The porcelain-covered spire of Wat Arun", tagline: "The Temple of Dawn on the river." }] },
          { area: "Krabi", places: [{ name: "Railay Beach", ref: "Krabi", image: "/images/places/railay-beach.jpg", imageAlt: "Limestone cliffs above Railay Beach", tagline: "Cliffs, calm water, boat-only beaches." }] },
          { area: "Surat Thani", places: [{ name: "Khao Sok", ref: "Khao Sok", image: "/images/places/khao-sok.jpg", imageAlt: "Long-tail boats on Cheow Lan Lake below limestone peaks", tagline: "Sleep on a raft in the rainforest." }] },
        ],
      },
    ],
  },

  /* ---------- India ---------- */
  {
    id: "356",
    name: "India",
    seasons: [
      { months: [11, 12, 1, 2, 3], score: 3, tag: "Best for winter", why: "Winter is India's high season: warm, dry days in Rajasthan, calm backwaters in Kerala and clear skies over the Taj Mahal." },
    ],
    rows: [
      {
        title: "The north",
        groups: [
          { area: "Agra", places: [{ name: "Taj Mahal", ref: "Taj Mahal", image: "/images/places/taj-mahal.jpg", imageAlt: "The white marble Taj Mahal behind its long pool", tagline: "White marble, pink at dawn." }] },
          { area: "Jaipur", places: [{ name: "The Pink City", ref: "Jaipur", image: "/images/places/jaipur.jpg", imageAlt: "A palace in Jaipur, Rajasthan", tagline: "Forts, palaces and busy bazaars." }] },
        ],
      },
      {
        title: "The south",
        groups: [
          { area: "Kerala", places: [{ name: "Kerala backwaters", ref: "Kerala backwaters", image: "/images/places/kerala-backwaters.jpg", imageAlt: "A houseboat on the palm-lined Kerala backwaters", tagline: "Drift by houseboat through the palms." }] },
          { area: "Karnataka", places: [{ name: "Hampi", ref: "Hampi", image: "/images/places/hampi.jpg", imageAlt: "Temple ruins among boulders at Hampi", tagline: "Ruined temples in a boulder landscape." }] },
        ],
      },
    ],
  },

  /* ---------- Egypt ---------- */
  {
    id: "818",
    name: "Egypt",
    seasons: [
      { months: [11, 12, 1, 2, 3], score: 3, tag: "Best for winter", why: "Mild, sunny winter days: the most comfortable time to see the pyramids, sail the Nile and sleep under the desert stars." },
      { months: [4, 10], score: 1, tag: "Warm & dry", why: "Warm but not yet scorching. Start early at the temples and rest through the afternoon." },
    ],
    rows: [
      {
        title: "Along the Nile",
        groups: [
          { area: "Cairo", places: [{ name: "Pyramids of Giza", ref: "Pyramids of Giza", image: "/images/places/pyramids-of-giza.jpg", imageAlt: "The Pyramids of Giza in the desert", tagline: "The last wonder of the ancient world." }] },
          { area: "Luxor", places: [{ name: "Luxor", ref: "Luxor", image: "/images/places/luxor.jpg", imageAlt: "Giant columns at a temple in Luxor", tagline: "Karnak's columns and the Valley of the Kings." }] },
          { area: "Aswan", places: [{ name: "Abu Simbel", ref: "Abu Simbel", image: "/images/places/abu-simbel.jpg", imageAlt: "The four giant statues of Ramesses II at Abu Simbel", tagline: "Four giant pharaohs carved in the cliff." }] },
        ],
      },
      {
        title: "The Western Desert",
        groups: [
          { area: "Siwa", places: [{ name: "Siwa Oasis", ref: "Siwa Oasis", image: "/images/places/siwa-oasis.jpg", imageAlt: "Palm groves and a salt lake at Siwa Oasis", tagline: "Salt lakes, palms and mud-brick towns." }] },
          { area: "Farafra", places: [{ name: "White Desert", ref: "White Desert", image: "/images/places/white-desert.jpg", imageAlt: "White chalk rock formations in the White Desert", tagline: "Chalk sculptures and a night under the stars." }] },
        ],
      },
    ],
  },

  /* ---------- Japan ---------- */
  {
    id: "392",
    name: "Japan",
    seasons: [
      { months: [12, 1, 2], score: 2, tag: "Snow season", why: "Snow on thatched roofs, steaming hot springs and the clearest views of Mount Fuji. Winter is crisp, bright and quieter than spring." },
      { months: [3, 4], score: 3, tag: "Cherry blossom", why: "Cherry blossom season: the trees bloom from south to north, and the whole country picnics under them." },
      { months: [10, 11], score: 3, tag: "Autumn colours", why: "Red and gold maples in Kyoto's temple gardens, with dry, sunny days." },
    ],
    rows: [
      {
        title: "Snow country & mountains",
        groups: [
          { area: "Gifu", places: [{ name: "Shirakawa-go", ref: "Shirakawa-go", image: "/images/places/shirakawa-go.jpg", imageAlt: "Steep thatched farmhouses in the village of Shirakawa-go", tagline: "Thatched farmhouses deep in the snow." }] },
          { area: "Yamanashi", places: [{ name: "Mount Fuji", ref: "Mount Fuji", image: "/images/places/mount-fuji.jpg", imageAlt: "Snow-capped Mount Fuji", tagline: "Clearest skies of the year in winter." }] },
          { area: "Kagoshima", places: [{ name: "Yakushima", ref: "Yakushima", image: "/images/places/yakushima.jpg", imageAlt: "Mossy ancient cedar forest on Yakushima", tagline: "Mossy forests of thousand-year-old cedars." }] },
        ],
      },
      {
        title: "Cities",
        groups: [
          { area: "Tokyo", places: [{ name: "Tokyo", ref: "Tokyo", image: "/images/places/tokyo.jpg", imageAlt: "Tokyo's skyline and streets", tagline: "Winter lights and steaming ramen." }] },
          { area: "Kyoto", places: [{ name: "Kyoto", ref: "Kyoto", image: "/images/places/kyoto.jpg", imageAlt: "A temple in Kyoto", tagline: "Quiet temples and old wooden streets." }] },
        ],
      },
    ],
  },

  /* ---------- Australia ---------- */
  {
    id: "036",
    name: "Australia",
    seasons: [
      { months: [12, 1, 2], score: 2, tag: "Summer escape", why: "Southern summer: long beach days in Sydney, and mild, green walks in Tasmania and on Kangaroo Island." },
      { months: [6, 7, 8], score: 2, tag: "Dry season", why: "The dry season up north: warm days at the reef and in the outback, with cool desert nights at Uluru." },
      { months: [9, 10, 11], score: 2, tag: "Spring", why: "Spring wildflowers, warm days and fewer crowds before the summer holidays." },
    ],
    rows: [
      {
        title: "Coast & reef",
        groups: [
          { area: "Sydney", places: [{ name: "Sydney Opera House", ref: "Sydney Opera House", image: "/images/places/sydney-opera-house.jpg", imageAlt: "The Sydney Opera House by the harbour", tagline: "Harbour ferries and beach days." }] },
          { area: "Queensland", places: [{ name: "Great Barrier Reef", ref: "Great Barrier Reef", image: "/images/places/whitsunday-islands.jpg", imageAlt: "White sand swirling into turquoise water in the Whitsunday Islands", tagline: "Swirling white sand in the Whitsundays." }] },
        ],
      },
      {
        title: "Wild places",
        groups: [
          { area: "Tasmania", places: [{ name: "Cradle Mountain", ref: "Cradle Mountain", image: "/images/places/cradle-mountain.jpg", imageAlt: "Cradle Mountain above Dove Lake", tagline: "Alpine lakes and wombats in the grass." }] },
          { area: "South Australia", places: [{ name: "Kangaroo Island", ref: "Kangaroo Island", image: "/images/places/kangaroo-island.jpg", imageAlt: "Rugged coast on Kangaroo Island", tagline: "Sea lions, koalas and wild coast." }] },
          { area: "Northern Territory", places: [{ name: "Uluru", ref: "Uluru", image: "/images/places/uluru.jpg", imageAlt: "The red rock of Uluru", tagline: "The red heart of the outback." }] },
        ],
      },
    ],
  },

  /* ---------- Vietnam ---------- */
  {
    id: "704",
    name: "Vietnam",
    seasons: [
      { months: [12, 1, 2, 3, 4], score: 2, tag: "Dry season", why: "Dry and sunny in the south, cool and misty in the north. Central Vietnam dries out from January." },
      { months: [9, 10], score: 1, tag: "Harvest", why: "Golden rice terraces in the far north before the harvest." },
    ],
    rows: [
      {
        title: "The north",
        groups: [
          { area: "Quảng Ninh", places: [{ name: "Ha Long Bay", ref: "Ha Long Bay", image: "/images/places/ha-long-bay.jpg", imageAlt: "Limestone islands rising from Ha Long Bay", tagline: "Thousands of limestone islands." }] },
          { area: "Ha Giang", places: [{ name: "Ha Giang Loop", ref: "Ha Giang", image: "/images/places/ha-giang.jpg", imageAlt: "A winding mountain road in Ha Giang", tagline: "Mountain passes on the Chinese border." }] },
        ],
      },
      {
        title: "Centre & south",
        groups: [
          { area: "Quảng Bình", places: [{ name: "Phong Nha", ref: "Phong Nha", image: "/images/places/phong-nha.jpg", imageAlt: "A boat inside a huge cave at Phong Nha", tagline: "Some of the world's largest caves." }] },
          { area: "Quảng Nam", places: [{ name: "Hoi An", ref: "Hoi An", image: "/images/places/hoi-an.jpg", imageAlt: "Lanterns along the river in Hoi An", tagline: "Lanterns over the old trading town." }] },
          { area: "Southern Vietnam", places: [{ name: "Mekong Delta", ref: "Mekong Delta", image: "/images/places/mekong-delta.jpg", imageAlt: "Boats at a floating market in the Mekong Delta", tagline: "Floating markets at sunrise." }] },
        ],
      },
    ],
  },

  /* ---------- Laos ---------- */
  {
    id: "418",
    name: "Laos",
    seasons: [
      { months: [11, 12, 1, 2], score: 2, tag: "Cool season", why: "Cool, clear days on the Mekong: the best time for trekking, cycling and river trips." },
    ],
    rows: [
      {
        title: "The north",
        groups: [
          { area: "Luang Prabang", places: [{ name: "Luang Prabang", ref: "Luang Prabang", image: "/images/places/luang-prabang.jpg", imageAlt: "Temple roofs in Luang Prabang", tagline: "Golden temples and the morning alms round." }] },
          { area: "Vang Vieng", places: [{ name: "Vang Vieng", ref: "Vang Vieng", image: "/images/places/vang-vieng.jpg", imageAlt: "Limestone peaks across the river at Vang Vieng", tagline: "Karst peaks and blue lagoons." }] },
          { area: "Xieng Khouang", places: [{ name: "Plain of Jars", ref: "Plain of Jars", image: "/images/places/plain-of-jars.jpg", imageAlt: "Ancient stone jars on a grassy hill", tagline: "Mysterious stone jars on the hills." }] },
        ],
      },
      {
        title: "The south",
        groups: [
          { area: "Champasak", places: [{ name: "4,000 Islands", ref: "4,000 Islands", image: "/images/places/4-000-islands.jpg", imageAlt: "Islands in the wide Mekong at Si Phan Don", tagline: "Hammocks, waterfalls and river dolphins." }] },
        ],
      },
    ],
  },

  /* ---------- France ---------- */
  {
    id: "250",
    name: "France",
    seasons: [
      { months: [12], score: 2, tag: "Festive season", why: "Christmas markets, lit-up streets in Paris and sunny winter days on the Riviera." },
      { months: [5, 6, 9], score: 3, tag: "Spring & early autumn", why: "Warm days, long evenings and fewer crowds than in July and August." },
      { months: [7, 8], score: 1, tag: "Summer", why: "Summer on the Riviera and in the gorges of Provence. Book early." },
    ],
    rows: [
      {
        title: "Paris & the north",
        groups: [
          { area: "Paris", places: [{ name: "Eiffel Tower", ref: "Eiffel Tower", image: "/images/places/eiffel-tower.jpg", imageAlt: "The Eiffel Tower in Paris", tagline: "Lights on the hour after dark." }] },
          { area: "Normandy", places: [{ name: "Mont-Saint-Michel", ref: "Mont-Saint-Michel", image: "/images/places/mont-saint-michel.jpg", imageAlt: "Mont-Saint-Michel abbey on its island", tagline: "An abbey island cut off by the tide." }] },
          { area: "Loire Valley", places: [{ name: "Loire châteaux", ref: "Loire Valley", image: "/images/places/loire-valley.jpg", imageAlt: "A château in the Loire Valley", tagline: "Fairy-tale castles along the river." }] },
        ],
      },
      {
        title: "The south",
        groups: [
          { area: "Nice", places: [{ name: "Nice", ref: "Nice", image: "/images/places/nice.jpg", imageAlt: "The curved seafront of Nice", tagline: "Winter sun on the Riviera." }] },
          { area: "Provence", places: [{ name: "Gorges du Verdon", ref: "Gorges du Verdon", image: "/images/places/gorges-du-verdon.jpg", imageAlt: "Turquoise river in the Gorges du Verdon", tagline: "A turquoise river in a deep canyon." }] },
        ],
      },
    ],
  },

  /* ---------- Italy ---------- */
  {
    id: "380",
    name: "Italy",
    seasons: [
      { months: [12, 1, 2], score: 1, tag: "Ski season", why: "Snow in the Dolomites, and quiet museums and piazzas in Rome and Venice." },
      { months: [4, 5, 6, 9, 10], score: 3, tag: "Spring & autumn", why: "Warm, sunny and less crowded: the best months for the coast and the cities." },
    ],
    rows: [
      {
        title: "Cities",
        groups: [
          { area: "Rome", places: [{ name: "Colosseum", ref: "Colosseum", image: "/images/places/colosseum.jpg", imageAlt: "The Colosseum in Rome", tagline: "Two thousand years of Rome." }] },
          { area: "Venice", places: [{ name: "Venice", ref: "Venice", image: "/images/places/venice.jpg", imageAlt: "Gondolas on a canal in Venice", tagline: "Misty canals without the crowds." }] },
        ],
      },
      {
        title: "Coast & mountains",
        groups: [
          { area: "South Tyrol", places: [{ name: "Dolomites", ref: "Dolomites", image: "/images/places/dolomites.jpg", imageAlt: "Jagged peaks of the Dolomites", tagline: "Ski under jagged pink peaks." }] },
          { area: "Basilicata", places: [{ name: "Matera", ref: "Matera", image: "/images/places/matera.jpg", imageAlt: "Cave houses of Matera at dusk", tagline: "A town carved into the rock." }] },
          { area: "Campania", places: [{ name: "Amalfi Coast", ref: "Amalfi Coast", image: "/images/places/amalfi-coast.jpg", imageAlt: "Colourful houses on the cliffs of the Amalfi Coast", tagline: "Colourful villages on the cliffs." }] },
        ],
      },
    ],
  },

  /* ---------- USA ---------- */
  {
    id: "840",
    name: "United States",
    seasons: [
      { months: [12], score: 1, tag: "Holiday season", why: "New York lights up for the holidays, and the desert parks are cool and quiet." },
      { months: [5, 6, 9, 10], score: 2, tag: "Park season", why: "Open trails, mild weather and autumn colours in the national parks." },
    ],
    rows: [
      {
        title: "The east",
        groups: [
          { area: "New York", places: [{ name: "New York City", ref: "New York City", image: "/images/places/new-york-city.jpg", imageAlt: "The Manhattan skyline", tagline: "Skating rinks and holiday windows." }] },
          { area: "Tennessee", places: [{ name: "Great Smoky Mountains", ref: "Great Smoky Mountains", image: "/images/places/great-smoky-mountains.jpg", imageAlt: "Misty ridges of the Great Smoky Mountains", tagline: "Misty ridges, endless forest." }] },
        ],
      },
      {
        title: "The west",
        groups: [
          { area: "Arizona", places: [{ name: "Grand Canyon", ref: "Grand Canyon", image: "/images/places/grand-canyon.jpg", imageAlt: "The layered red cliffs of the Grand Canyon", tagline: "A mile deep, snow on the rim in winter." }] },
          { area: "California", places: [{ name: "Yosemite", ref: "Yosemite", image: "/images/places/yosemite.jpg", imageAlt: "Granite cliffs above Yosemite Valley", tagline: "Granite walls and giant sequoias." }] },
          { area: "Washington", places: [{ name: "Olympic National Park", ref: "Olympic National Park", image: "/images/places/olympic-national-park.jpg", imageAlt: "Mossy rainforest in Olympic National Park", tagline: "Rainforest, glaciers and wild beaches." }] },
        ],
      },
    ],
  },

  /* ---------- Brazil ---------- */
  {
    id: "076",
    name: "Brazil",
    seasons: [
      { months: [12, 1, 2, 3], score: 1, tag: "Summer escape", why: "Southern summer: beach life in Rio and Iguaçu Falls at full power. Expect warm rain showers." },
      { months: [6, 7, 8, 9], score: 2, tag: "Dry season", why: "The lagoons of Lençóis Maranhenses are full, and the Amazon and the canyons are dry enough to explore." },
    ],
    rows: [
      {
        title: "Coast & dunes",
        groups: [
          { area: "Rio de Janeiro", places: [{ name: "Christ the Redeemer", ref: "Christ the Redeemer", image: "/images/places/christ-the-redeemer.jpg", imageAlt: "Christ the Redeemer above Rio de Janeiro", tagline: "Rio's beaches from above." }] },
          { area: "Maranhão", places: [{ name: "Lençóis Maranhenses", ref: "Lençóis Maranhenses", image: "/images/places/lencois-maranhenses.jpg", imageAlt: "Blue lagoons between white sand dunes", tagline: "Blue lagoons between white dunes." }] },
        ],
      },
      {
        title: "Falls, forest & canyons",
        groups: [
          { area: "Paraná", places: [{ name: "Iguaçu Falls", ref: "Iguaçu Falls", image: "/images/places/iguacu-falls.jpg", imageAlt: "The wide curtain of Iguaçu Falls", tagline: "275 waterfalls in one roar." }] },
          { area: "Amazonas", places: [{ name: "The Amazon", ref: "Amazon (Manaus)", image: "/images/places/amazon.jpg", imageAlt: "The Amazon rainforest and river", tagline: "River lodges in the rainforest." }] },
          { area: "Bahia", places: [{ name: "Chapada Diamantina", ref: "Chapada Diamantina", image: "/images/places/chapada-diamantina.jpg", imageAlt: "Flat-topped mountains of Chapada Diamantina", tagline: "Table mountains and swimming holes." }] },
        ],
      },
    ],
  },

  /* ---------- Peru ---------- */
  {
    id: "604",
    name: "Peru",
    seasons: [
      { months: [5, 6, 7, 8, 9], score: 3, tag: "Dry season", why: "Dry, sunny days in the Andes: the best time for Machu Picchu and the high trails." },
      { months: [12, 1, 2, 3], score: 1, tag: "Coast summer", why: "Summer on the desert coast. The Andes are rainy, so pack a jacket for Machu Picchu." },
    ],
    rows: [
      {
        title: "The Andes",
        groups: [
          { area: "Cusco", places: [{ name: "Machu Picchu", ref: "Machu Picchu", image: "/images/places/machu-picchu.jpg", imageAlt: "The ruins of Machu Picchu below a green peak", tagline: "The Inca city in the clouds." }] },
          { area: "Puno", places: [{ name: "Lake Titicaca", ref: "Lake Titicaca", image: "/images/places/lake-titicaca.jpg", imageAlt: "Reed islands on Lake Titicaca", tagline: "Floating reed islands at 3,800 m." }] },
          { area: "Arequipa", places: [{ name: "Colca Canyon", ref: "Colca Canyon", image: "/images/places/colca-canyon.jpg", imageAlt: "Terraced slopes of the Colca Canyon", tagline: "Condors over one of the deepest canyons." }] },
        ],
      },
      {
        title: "The coast",
        groups: [
          { area: "Ica", places: [{ name: "Huacachina", ref: "Huacachina", image: "/images/places/huacachina.jpg", imageAlt: "A small oasis lagoon among giant sand dunes", tagline: "A desert oasis among giant dunes." }] },
        ],
      },
    ],
  },
];
