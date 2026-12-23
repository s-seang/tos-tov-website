/* =============================================================
   COUNTRY GUIDES (shown under the map when a country is clicked)
   Every country on the map has a guide. Cambodia uses the
   original sections (places.ts + listings.ts,
   with booking). The countries below get a guide built from:
   - their places in countries.ts (name, photo, kind)
   - the text + video here, matched by place name
   - real neighbourhoods to stay in and real food spots
     (no invented hotels or restaurants, no booking yet)
   `video` is a YouTube video id (the part after "watch?v=").
   To add a country: add an entry here; it must also exist in
   countries.ts.
   ============================================================= */
import type { CountryGuide } from "@/types";

export const guides: CountryGuide[] = [
  /* ---------- Thailand ---------- */
  {
    id: "764",
    places: {
      "Wat Arun": {
        area: "Bangkok",
        summary:
          "The Temple of Dawn on the Chao Phraya river, its central spire covered in pieces of Chinese porcelain. Climb the steep steps, then take the ferry across to Wat Pho.",
        imageAlt: "The porcelain-covered spire of Wat Arun in Bangkok",
        video: "te1yodnMEC4",
      },
      "Chiang Mai": {
        area: "Northern Thailand",
        summary:
          "The old walled city of the north, with hundreds of temples. Ride up Doi Suthep for the golden chedi and views over the valley, then come back down for the night markets.",
        imageAlt: "The golden chedi of Wat Phra That Doi Suthep above Chiang Mai",
        video: "rqrgul3olkM",
      },
      Krabi: {
        area: "Andaman coast",
        summary:
          "Railay Beach can only be reached by boat and is framed by limestone cliffs. Swim, rock-climb, or island-hop to Phi Phi and the Hong islands.",
        imageAlt: "Limestone cliffs above the sand at Railay Beach, Krabi",
        video: "Xotkh_a01Ik",
      },
      Pai: {
        area: "Mae Hong Son",
        summary:
          "A small mountain town at the end of a famously winding road from Chiang Mai: waterfalls, hot springs, canyon sunsets and a relaxed night market.",
        imageAlt: "Swimmers in a rock pool below a waterfall near Pai",
        video: "v8VJoMMGspU",
      },
      Sukhothai: {
        area: "Central Thailand",
        summary:
          "Thailand's first capital, from the 13th century. Cycle between lotus ponds and great seated Buddhas in the UNESCO historical park.",
        imageAlt: "The giant hand of the seated Buddha at Wat Si Chum, Sukhothai",
        video: "141E-qHazNo",
      },
      "Khao Sok": {
        area: "Surat Thani",
        summary:
          "Ancient rainforest around Cheow Lan Lake. Sleep in a floating raft house and kayak between limestone peaks rising from the water.",
        imageAlt: "Long-tail boats on Cheow Lan Lake below limestone peaks, Khao Sok",
        video: "cEqkOY84u0E",
      },
    },
    stay: [
      { name: "Riverside", area: "Bangkok", detail: "Hotels along the Chao Phraya, with river ferries to the Grand Palace and Wat Arun." },
      { name: "Old City (inside the moat)", area: "Chiang Mai", detail: "Walk to temples, cafés and the Sunday Walking Street market." },
      { name: "Ao Nang", area: "Krabi", detail: "Beach town with long-tail boats to Railay and the islands." },
    ],
    eat: [
      { name: "Yaowarat (Chinatown)", area: "Bangkok", detail: "Street food after dark: seafood, noodles and mango sticky rice." },
      { name: "Or Tor Kor Market", area: "Bangkok", detail: "One of the city's best fresh markets, next to Chatuchak weekend market." },
      { name: "Khao soi", area: "Chiang Mai", detail: "The north's signature dish: curry noodle soup topped with crispy noodles." },
    ],
  },

  /* ---------- Japan ---------- */
  {
    id: "392",
    places: {
      Tokyo: {
        area: "Kantō",
        summary:
          "Neon crossings in Shibuya, old temples in Asakusa and some of the best food in the world, all linked by fast, punctual trains.",
        imageAlt: "Tokyo at night with the Rainbow Bridge lit up",
        video: "TUBDzfl5Hrk",
      },
      Kyoto: {
        area: "Kansai",
        summary:
          "Thousands of red torii gates at Fushimi Inari, the wooden stage of Kiyomizu-dera and the old wooden streets of Gion.",
        imageAlt: "A path through red torii gates at Fushimi Inari, Kyoto",
        video: "kiebUG2F5G0",
      },
      "Mount Fuji": {
        area: "Yamanashi",
        summary:
          "Japan's highest peak, 3,776 m. See it mirrored in Lake Kawaguchi, or climb it during the summer season in July and August.",
        imageAlt: "Snow-capped Mount Fuji",
        video: "uYE-sw_ghY8",
      },
      "Shirakawa-go": {
        area: "Gifu",
        summary:
          "A UNESCO village of steep thatched farmhouses in a mountain valley, most magical under winter snow.",
        imageAlt: "The thatched farmhouses of Shirakawa-go in a green mountain valley",
        video: "250BFPDmJZs",
      },
      Yakushima: {
        area: "Kagoshima",
        summary:
          "A rainy island of moss and ancient cedar trees. Hike to Jōmon Sugi, a cedar thought to be thousands of years old.",
        imageAlt: "Moss-covered forest on Yakushima island",
        video: "_JvVguA3xKU",
      },
    },
    stay: [
      { name: "Shinjuku or Shibuya", area: "Tokyo", detail: "Big train hubs: easy day trips by day, food and nightlife after dark." },
      { name: "Higashiyama and Gion", area: "Kyoto", detail: "Walk to temples and old streets early in the morning, before the crowds." },
      { name: "Lake Kawaguchi", area: "Mount Fuji", detail: "Ryokan inns with Fuji views and hot-spring baths." },
    ],
    eat: [
      { name: "Tsukiji Outer Market", area: "Tokyo", detail: "Sushi, sweet rolled omelette and grilled seafood for breakfast." },
      { name: "Nishiki Market", area: "Kyoto", detail: "A narrow covered market of pickles, tofu and matcha sweets." },
      { name: "Dōtonbori", area: "Osaka", detail: "Takoyaki and okonomiyaki under neon signs, a short train ride from Kyoto." },
    ],
  },

  /* ---------- France ---------- */
  {
    id: "250",
    places: {
      "Eiffel Tower": {
        area: "Paris",
        summary:
          "Paris's iron landmark from 1889. Go up at dusk to watch the city light up, then walk along the Seine towards the Louvre.",
        imageAlt: "The Eiffel Tower against a blue sky",
        video: "RmnRF_lNDbA",
      },
      "Mont-Saint-Michel": {
        area: "Normandy",
        summary:
          "An abbey on a tidal island: at high tide the bay floods all around it. Stay into the evening, after the day visitors leave.",
        imageAlt: "Mont-Saint-Michel abbey rising from the bay",
        video: "_Y_Ybz7c_ew",
      },
      Nice: {
        area: "French Riviera",
        summary:
          "Pebble beaches, the Promenade des Anglais and a colourful old town, with Monaco and hilltop villages close by.",
        imageAlt: "The curving beach and promenade of Nice at sunset",
        video: "tfXmeR23Afk",
      },
      "Loire Valley": {
        area: "Centre-Val de Loire",
        summary:
          "A river valley of Renaissance châteaux such as Chambord and Chenonceau, best explored by bike between vineyards.",
        imageAlt: "The Château de Chambord and its gardens from the air",
        video: "cbQRtf0XG6c",
      },
      "Gorges du Verdon": {
        area: "Provence",
        summary:
          "A deep limestone canyon with a turquoise river. Rent a pedal boat on the water or drive the road along the rim.",
        imageAlt: "Turquoise water winding through the Gorges du Verdon",
        video: "iaPRl4Y649Y",
      },
    },
    stay: [
      { name: "Le Marais", area: "Paris", detail: "Old streets, small museums and cafés, central for walking everywhere." },
      { name: "Vieux Nice (Old Town)", area: "Nice", detail: "Steps from the beach and the morning market on Cours Saleya." },
      { name: "Amboise", area: "Loire Valley", detail: "A small town with its own château, central for visiting the others." },
    ],
    eat: [
      { name: "Rue Montorgueil", area: "Paris", detail: "A lively market street of bakeries, cheese shops and cafés." },
      { name: "Cours Saleya market", area: "Nice", detail: "Try socca, a crispy chickpea pancake, hot from the stall." },
      { name: "Crêpes and cider", area: "Normandy", detail: "Normandy's classic pairing, the perfect stop after Mont-Saint-Michel." },
    ],
  },

  /* ---------- Italy ---------- */
  {
    id: "380",
    places: {
      Colosseum: {
        area: "Rome",
        summary:
          "The great amphitheatre of ancient Rome, next to the Roman Forum and the Palatine Hill. Book a timed ticket ahead.",
        imageAlt: "The Colosseum in Rome",
        video: "56tlOtVn40c",
      },
      Venice: {
        area: "Veneto",
        summary:
          "A city of canals with no cars. Get lost away from St Mark's Square, then ride a water bus down the Grand Canal.",
        imageAlt: "Venice and its lagoon seen from the air",
        video: "50z58XAVBgc",
      },
      "Amalfi Coast": {
        area: "Campania",
        summary:
          "Pastel villages like Positano and Amalfi stacked on cliffs above the sea. Travel between them by ferry.",
        imageAlt: "Villages on green cliffs above the sea on the Amalfi Coast",
        video: "xGgDskfTCvY",
      },
      Matera: {
        area: "Basilicata",
        summary:
          "The Sassi: ancient cave homes carved into a ravine, now hotels and restaurants. Spectacular when lit up at night.",
        imageAlt: "The stone cave houses of the Sassi di Matera",
        video: "77dFX8wZDtw",
      },
      Dolomites: {
        area: "South Tyrol",
        summary:
          "Jagged pale peaks for hiking in summer and skiing in winter. Walk the loop around the Tre Cime di Lavaredo.",
        imageAlt: "Pale Dolomite peaks above a green valley and town",
        video: "vQI2siM-gqA",
      },
    },
    stay: [
      { name: "Monti or Trastevere", area: "Rome", detail: "Monti is a short walk from the Colosseum; Trastevere has ivy-covered lanes and trattorias." },
      { name: "Cannaregio", area: "Venice", detail: "Quieter canals where Venetians live, still walkable to everything." },
      { name: "Sorrento", area: "Amalfi Coast", detail: "A calmer base, with ferries to Positano, Amalfi and Capri." },
    ],
    eat: [
      { name: "Trastevere trattorias", area: "Rome", detail: "Cacio e pepe, carbonara and supplì, fried rice balls with mozzarella." },
      { name: "Bàcari wine bars", area: "Venice", detail: "Cicchetti, small bites on bread, with a glass of local wine." },
      { name: "Pizza in Naples", area: "Campania", detail: "Neapolitan pizza where it was invented, on the way to the Amalfi Coast." },
    ],
  },

  /* ---------- Vietnam ---------- */
  {
    id: "704",
    places: {
      "Ha Long Bay": {
        area: "Quảng Ninh",
        summary:
          "Thousands of limestone islands rising from green water. Stay overnight on a boat and kayak into hidden lagoons.",
        imageAlt: "Limestone islands in the green water of Ha Long Bay",
        video: "fAS29vl-RPY",
      },
      "Hoi An": {
        area: "Quảng Nam",
        summary:
          "An old riverside trading port of yellow shophouses, lit by silk lanterns at night. Have clothes tailored, then cycle out to the rice fields.",
        imageAlt: "Yellow shophouses and wooden boats along the river in Hoi An",
        video: "U5ZN0-cki6Y",
      },
      "Mekong Delta": {
        area: "Southern Vietnam",
        summary:
          "A green maze of rivers and canals. Take an early boat to the Cai Rang floating market near Can Tho.",
        imageAlt: "Boats piled with fruit at a floating market in the Mekong Delta",
        video: "6J1ead2Rsn4",
      },
      "Ha Giang": {
        area: "Far north",
        summary:
          "Vietnam's wildest mountain loop: winding passes, terraced valleys and village markets near the Chinese border.",
        imageAlt: "Steep green mountains in Ha Giang",
        video: "rJZ1pjsu5OA",
      },
      "Phong Nha": {
        area: "Quảng Bình",
        summary:
          "A national park of giant caves. Take a boat into Phong Nha Cave, or walk the boardwalks deep inside Paradise Cave.",
        imageAlt: "The mouth of Phong Nha Cave below a forested cliff",
        video: "do33N7lFpyw",
      },
    },
    stay: [
      { name: "Old Quarter", area: "Hanoi", detail: "Busy lanes of street food near Hoan Kiem Lake; the base for trips to Ha Long Bay." },
      { name: "Old Town or An Bang Beach", area: "Hoi An", detail: "Walk to the lanterns at night, or stay by the sea and cycle in." },
      { name: "District 1", area: "Ho Chi Minh City", detail: "Central for markets and museums, and for day trips to the Mekong Delta." },
    ],
    eat: [
      { name: "Old Quarter street food", area: "Hanoi", detail: "Phở for breakfast, bún chả for lunch, egg coffee in the afternoon." },
      { name: "Cao lầu", area: "Hoi An", detail: "Chewy noodles with pork and fresh herbs, a dish of Hoi An." },
      { name: "Bến Thành Market", area: "Ho Chi Minh City", detail: "Bánh mì, broken rice and fresh tropical fruit." },
    ],
  },

  /* ---------- Laos ---------- */
  {
    id: "418",
    places: {
      "Luang Prabang": {
        area: "Northern Laos",
        summary:
          "A UNESCO town of gilded temples where the Nam Khan meets the Mekong. Watch the dawn alms round, then swim at Kuang Si Falls.",
        imageAlt: "The sweeping roofs of Wat Xieng Thong in Luang Prabang",
        video: "Uw--z3ch60g",
      },
      "Vang Vieng": {
        area: "Vientiane Province",
        summary:
          "Limestone peaks above the Nam Song river. Go tubing or kayaking, or float over the valley in a hot-air balloon.",
        imageAlt: "Morning mist between the limestone peaks around Vang Vieng",
        video: "4Z4R2Mvb5dY",
      },
      "Plain of Jars": {
        area: "Xieng Khouang",
        summary:
          "Huge stone jars scattered across the hills, around 2,000 years old. Nobody knows for sure why they were made.",
        imageAlt: "Ancient stone jars on a grassy hill at the Plain of Jars",
        video: "6z9TE6Kr3dY",
      },
      "4,000 Islands": {
        area: "Champasak",
        summary:
          "Si Phan Don, where the Mekong spreads into countless islands. Hammocks, bike rides and the thundering Khone Phapheng falls.",
        imageAlt: "Rapids on the Mekong among the 4,000 Islands",
        video: "zJKczLJu7pg",
      },
    },
    stay: [
      { name: "Old town peninsula", area: "Luang Prabang", detail: "Walk to the temples, the night market and the morning alms round." },
      { name: "Riverside", area: "Vang Vieng", detail: "Bungalows facing the limestone peaks across the Nam Song." },
      { name: "Don Det or Don Khon", area: "4,000 Islands", detail: "Riverside bungalows with hammocks; bikes to the waterfalls." },
    ],
    eat: [
      { name: "Night market food alley", area: "Luang Prabang", detail: "Grilled fish, sticky rice and buffet plates for a few dollars." },
      { name: "Laap", area: "All over Laos", detail: "Minced meat salad with herbs, lime and toasted rice, eaten with sticky rice." },
      { name: "Khao piak sen", area: "All over Laos", detail: "Thick rice-noodle soup, a warming breakfast." },
    ],
  },

  /* ---------- India ---------- */
  {
    id: "356",
    places: {
      "Taj Mahal": {
        area: "Agra",
        summary:
          "The white marble tomb Shah Jahan built for his wife Mumtaz Mahal. Come at sunrise, when the crowds are smallest. Closed on Fridays.",
        imageAlt: "The Taj Mahal and its long reflecting pool",
        video: "665AHTNpf2o",
      },
      Jaipur: {
        area: "Rajasthan",
        summary:
          "The Pink City: the honeycomb windows of the Hawa Mahal, Amber Fort on its hill and busy bazaars.",
        imageAlt: "The pink honeycomb facade of the Hawa Mahal in Jaipur",
        video: "Oj26TtwrSNk",
      },
      "Kerala backwaters": {
        area: "Kerala",
        summary: "Calm canals and lagoons lined with palms. Spend a night on a houseboat from Alleppey.",
        imageAlt: "A houseboat on the calm water of the Kerala backwaters",
        video: "bDe2ukCv5gM",
      },
      Hampi: {
        area: "Karnataka",
        summary:
          "Ruins of the Vijayanagara capital spread among giant boulders, with temples like Virupaksha still in use.",
        imageAlt: "The tall gateway tower of the Virupaksha temple in Hampi",
        video: "ChchmDc_OhI",
      },
      "Spiti Valley": {
        area: "Himachal Pradesh",
        summary:
          "A high, cold desert valley of monasteries and tiny villages, reached in summer by mountain roads.",
        imageAlt: "A wide river valley between bare mountains in Spiti",
        video: "pR9Qx3Rt2Ds",
      },
    },
    stay: [
      { name: "Taj Ganj", area: "Agra", detail: "A short walk to the Taj Mahal gates, for an early start." },
      { name: "Old City (Pink City)", area: "Jaipur", detail: "Heritage haveli hotels near the bazaars and the Hawa Mahal." },
      { name: "Fort Kochi", area: "Kerala", detail: "Old colonial streets and Chinese fishing nets; a good start for the backwaters." },
    ],
    eat: [
      { name: "Chandni Chowk", area: "Delhi", detail: "Old Delhi's food street: stuffed parathas, chaat and jalebis." },
      { name: "Dal baati churma", area: "Jaipur", detail: "Rajasthan's classic: baked wheat balls with lentils and a sweet crumble." },
      { name: "Kerala sadya", area: "Kerala", detail: "A vegetarian feast served on a banana leaf." },
    ],
  },

  /* ---------- Egypt ---------- */
  {
    id: "818",
    places: {
      "Pyramids of Giza": {
        area: "Cairo",
        summary:
          "The only one of the Seven Wonders of the Ancient World still standing, with the Sphinx at their feet.",
        imageAlt: "The three Pyramids of Giza in the desert",
        video: "u1S9p3IfCV0",
      },
      Luxor: {
        area: "Upper Egypt",
        summary:
          "Karnak's forest of giant columns on the east bank, the Valley of the Kings on the west. See it all from a hot-air balloon at dawn.",
        imageAlt: "Giant carved columns at Karnak Temple, Luxor",
        video: "CqO4PE4uZhc",
      },
      "Abu Simbel": {
        area: "Aswan",
        summary:
          "Ramesses II's huge rock-cut temples, moved block by block in the 1960s to save them from the rising Lake Nasser.",
        imageAlt: "The colossal statues at the entrance of Abu Simbel",
        video: "bto8E7xBEvE",
      },
      "Siwa Oasis": {
        area: "Western Desert",
        summary:
          "A palm-fringed oasis near the Libyan border, with salt lakes to float in and a crumbling mud-brick old town.",
        imageAlt: "Sunset over rocks and a salt lake at Siwa Oasis",
        video: "4thBZg8tjOI",
      },
      "White Desert": {
        area: "Farafra",
        summary:
          "Chalk rocks shaped by the wind into mushrooms and giants. Camp overnight under the stars.",
        imageAlt: "A wind-carved white chalk rock shaped like a mushroom in the White Desert",
        video: "QxR2Z-HQ7as",
      },
    },
    stay: [
      { name: "Giza", area: "Cairo", detail: "Hotels with pyramid views, for sunrise on the plateau." },
      { name: "West Bank", area: "Luxor", detail: "Quiet guesthouses close to the Valley of the Kings." },
      { name: "Nubian villages", area: "Aswan", detail: "Colourful guesthouses by the Nile; the base for Abu Simbel." },
    ],
    eat: [
      { name: "Koshari", area: "Cairo", detail: "Egypt's favourite street food: rice, lentils and pasta with spicy tomato sauce." },
      { name: "Khan el-Khalili", area: "Cairo", detail: "The old bazaar; stop for mint tea at a café in the lanes." },
      { name: "Ful medames", area: "All over Egypt", detail: "Slow-cooked fava beans, the classic breakfast." },
    ],
  },

  /* ---------- United States ---------- */
  {
    id: "840",
    places: {
      "Grand Canyon": {
        area: "Arizona",
        summary:
          "About a mile deep and carved by the Colorado River. Watch sunset from the South Rim, or hike down the Bright Angel Trail.",
        imageAlt: "Sunlit cliffs of the Grand Canyon",
        video: "seCduGFPZ5A",
      },
      "New York City": {
        area: "New York",
        summary: "Times Square, Central Park and the Statue of Liberty, with views from the top of the Empire State Building.",
        imageAlt: "The Manhattan skyline at dusk with the Empire State Building lit up",
        video: "dJm43N7E_pA",
      },
      Yosemite: {
        area: "California",
        summary:
          "Granite giants El Capitan and Half Dome above a valley of waterfalls, with giant sequoia groves nearby.",
        imageAlt: "El Capitan and Bridalveil Fall above Yosemite Valley",
        video: "3udp8E_aYRk",
      },
      "Olympic National Park": {
        area: "Washington",
        summary:
          "Three worlds in one park: wild Pacific beaches, the mossy Hoh Rain Forest and glacier-capped mountains.",
        imageAlt: "Sea stacks and driftwood on a beach in Olympic National Park",
        video: "eu8SA_2At3U",
      },
      "Great Smoky Mountains": {
        area: "Tennessee and North Carolina",
        summary: "Misty forested ridges, old farm cabins and blazing autumn colour in America's most visited national park.",
        imageAlt: "Autumn forest in the Great Smoky Mountains",
        video: "i_WME0gAO_g",
      },
    },
    stay: [
      { name: "Grand Canyon Village", area: "South Rim", detail: "Lodges right on the rim, for sunrise and sunset without a drive." },
      { name: "Midtown Manhattan", area: "New York", detail: "Walk to Times Square and Central Park; the subway goes everywhere." },
      { name: "Yosemite Valley", area: "California", detail: "Lodges and campsites below the cliffs; book months ahead." },
    ],
    eat: [
      { name: "A New York slice", area: "New York", detail: "Thin, foldable pizza by the slice, a city classic." },
      { name: "Chelsea Market", area: "New York", detail: "An indoor food hall under the High Line park." },
      { name: "Southern barbecue", area: "Tennessee", detail: "Slow-smoked pork and ribs on the way to the Smokies." },
    ],
  },

  /* ---------- Brazil ---------- */
  {
    id: "076",
    places: {
      "Christ the Redeemer": {
        area: "Rio de Janeiro",
        summary: "The 30-metre statue on Corcovado mountain, with views over Sugarloaf, Copacabana and the whole bay.",
        imageAlt: "The Christ the Redeemer statue on top of Corcovado",
        video: "oq-2m2diCy8",
      },
      "Iguaçu Falls": {
        area: "Paraná",
        summary:
          "Hundreds of waterfalls on the border with Argentina. Walk right up to the Devil's Throat on the Brazilian side.",
        imageAlt: "The Iguaçu Falls seen from the air",
        video: "d-kYRwDH-CQ",
      },
      "Amazon (Manaus)": {
        area: "Amazonas",
        summary:
          "The gateway to the rainforest. See the Meeting of the Waters, where the dark Rio Negro meets the sandy Solimões.",
        imageAlt: "Rivers winding through rainforest near Manaus",
        video: "hRqeAuB_6lc",
      },
      "Lençóis Maranhenses": {
        area: "Maranhão",
        summary: "White sand dunes filled with blue-green rain lagoons, at their fullest in the middle of the year.",
        imageAlt: "Blue lagoons between white sand dunes in Lençóis Maranhenses",
        video: "7Ikc0bRgwHw",
      },
      "Chapada Diamantina": {
        area: "Bahia",
        summary: "Table mountains, waterfalls and caves for hiking, around the old diamond-mining town of Lençóis.",
        imageAlt: "Flat-topped mountains above a green valley in Chapada Diamantina",
        video: "fOP9Qi0mok0",
      },
    },
    stay: [
      { name: "Copacabana or Ipanema", area: "Rio de Janeiro", detail: "Right on the beach, with the metro into the city." },
      { name: "Foz do Iguaçu", area: "Paraná", detail: "The town on the Brazilian side, a short drive from the falls." },
      { name: "River lodges near Manaus", area: "Amazonas", detail: "Stay on the river for jungle walks and the forest at night." },
    ],
    eat: [
      { name: "Churrascaria", area: "Rio de Janeiro", detail: "All-you-can-eat grilled meats carved at your table." },
      { name: "Feijoada", area: "Rio de Janeiro", detail: "Black bean and pork stew, traditionally eaten on Saturdays." },
      { name: "Acarajé", area: "Bahia", detail: "Fried black-eyed pea fritters stuffed with shrimp, from street stalls." },
    ],
  },

  /* ---------- Peru ---------- */
  {
    id: "604",
    places: {
      "Machu Picchu": {
        area: "Cusco region",
        summary:
          "The Inca citadel high in the Andes. Hike the Inca Trail or take the train to Aguas Calientes; book tickets well ahead.",
        imageAlt: "The ruins of Machu Picchu below the peak of Huayna Picchu",
        video: "Imzu3vTMOUo",
      },
      "Lake Titicaca": {
        area: "Puno",
        summary:
          "A huge, deep-blue lake at about 3,800 m. Visit the floating reed islands of the Uros people.",
        imageAlt: "Hills and bays along the shore of Lake Titicaca",
        video: "5r9D16YY-TM",
      },
      "Colca Canyon": {
        area: "Arequipa",
        summary:
          "One of the deepest canyons in the world. Watch Andean condors glide past at the Cruz del Cóndor lookout.",
        imageAlt: "Terraced fields on the green slopes of Colca Canyon",
        video: "CwnDTnBJaeU",
      },
      Huacachina: {
        area: "Ica",
        summary: "A tiny palm-lined oasis among giant sand dunes. Ride a dune buggy and sandboard at sunset.",
        imageAlt: "The Huacachina oasis surrounded by sand dunes",
        video: "rRMDIhTPUuY",
      },
    },
    stay: [
      { name: "Historic centre", area: "Cusco", detail: "Colonial plazas and Inca walls; spend two days here to get used to the altitude." },
      { name: "Aguas Calientes", area: "Machu Picchu", detail: "The town below the ruins, for the first bus up at dawn." },
      { name: "Miraflores", area: "Lima", detail: "Clifftop parks over the Pacific and many of the capital's best restaurants." },
    ],
    eat: [
      { name: "Ceviche", area: "Lima", detail: "Raw fish 'cooked' in lime juice, Peru's national dish." },
      { name: "San Pedro Market", area: "Cusco", detail: "Fresh juices, soups and Andean cheeses." },
      { name: "Lomo saltado", area: "All over Peru", detail: "Stir-fried beef with chips, where Peruvian and Chinese cooking meet." },
    ],
  },

  /* ---------- Australia ---------- */
  {
    id: "036",
    places: {
      "Sydney Opera House": {
        area: "Sydney",
        summary:
          "The sail-shaped landmark on Sydney Harbour. Walk round to the Harbour Bridge, then take the ferry to Manly.",
        imageAlt: "The white sails of the Sydney Opera House by the harbour",
        video: "6TAY8h0Bgxk",
      },
      "Great Barrier Reef": {
        area: "Queensland",
        summary:
          "The world's largest coral reef system. Snorkel from Cairns, or sail the Whitsunday Islands to Whitehaven Beach.",
        imageAlt: "Swimmers in clear turquoise water in the Whitsunday Islands",
        video: "ikKOuHwUYzA",
      },
      Uluru: {
        area: "Northern Territory",
        summary:
          "A huge sandstone monolith in the red centre, sacred to the Anangu people. Watch it glow red at sunset.",
        imageAlt: "Uluru glowing red under a blue sky",
        video: "XR2LVG8rvlA",
      },
      "Kangaroo Island": {
        area: "South Australia",
        summary: "A wild coast full of wildlife: sea lions on the beach, koalas in the trees and kangaroos at dusk.",
        imageAlt: "Red heath above a wild beach on Kangaroo Island",
        video: "BRJ4zGxzkak",
      },
      "Cradle Mountain": {
        area: "Tasmania",
        summary: "Jagged peaks above Dove Lake, and the start of the multi-day Overland Track.",
        imageAlt: "Cradle Mountain above the blue water of Dove Lake",
        video: "nNFLCOUgOLg",
      },
    },
    stay: [
      { name: "The Rocks and Circular Quay", area: "Sydney", detail: "Steps from the Opera House and the harbour ferries." },
      { name: "Airlie Beach", area: "Queensland", detail: "The base for sailing the Whitsundays and the reef." },
      { name: "Yulara", area: "Northern Territory", detail: "The resort town next to Uluru-Kata Tjuta National Park." },
    ],
    eat: [
      { name: "Sydney Fish Market", area: "Sydney", detail: "Fresh oysters and fish and chips by the water." },
      { name: "Bondi cafés", area: "Sydney", detail: "Smashed avocado and a flat white after the coastal walk." },
      { name: "Barramundi", area: "Queensland", detail: "Australia's favourite fish, grilled, on menus all over the north." },
    ],
  },
];

export const guidesById = new Map(guides.map((g) => [g.id, g]));
