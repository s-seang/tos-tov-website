/* =============================================================
   TRIP PLANNER: EXTRA CHECKED VENUES (planner only)
   Same rule and shapes as explore.ts: only facts from the
   venue's own official page (or, where noted, Wikipedia), each
   with its `sources`. Missing details stay missing and show as
   "Information unavailable". Checked on 23 December 2026.

   These are NOT in explore.ts on purpose: they appear in the
   trip planner's day-by-day plans only, not as cards in the
   "Explore the World" section (and they have no /explore page).

   `stayFit` says which answers a checked hotel suits:
   the stay types (hotel, resort, hostel, guesthouse) and the
   budget levels. It is a planning choice, not a fact about price.
   ============================================================= */
import type { ExplorePlace, Source, VideoMedia } from "@/data/explore";
import type { Budget } from "@/data/trips";

const video = (id: string, title: string, channel: string): VideoMedia => ({ type: "video", id, title, channel });
const TZ = "Asia/Phnom_Penh";

/* ---------- Official sources ---------- */
const HAVEN_MENU: Source = { label: "HAVEN: Our Menu (official, November 2026 menu)", url: "https://havencambodia.com/our-menu/" };
const HAVEN_HOME: Source = { label: "HAVEN (official)", url: "https://havencambodia.com/" };
const KOMMUNE_MENU: Source = {
  label: "Shangri-La Phnom Penh: Kommune food menu (official PDF, 7 May 2025)",
  url: "https://sitecore-cd.shangri-la.com/-/media/Shangri-La/phnompenh_shangrila/offers/Dining/20250507_slpp_menu_kommune_food.pdf",
};
const ONEDERZ_SR: Source = { label: "Onederz Siem Reap (official)", url: "https://www.onederz.com/siem-reap/" };
const ONEDERZ_PP: Source = { label: "Onederz Phnom Penh (official)", url: "https://www.onederz.com/phnom-penh/" };
const KBC: Source = { label: "Knai Bang Chatt (official)", url: "https://knaibangchatt.com/" };

/** Price as printed: US$ first, then riel (HAVEN prints both, 10% VAT included). */
const usdRiel = (usd: string, riel: string) => `US$${usd} · ${riel} riel`;

export const tripVenues: ExplorePlace[] = [
  /* ======================= CAMBODIA ======================= */
  {
    id: "pub-street",
    type: "attraction",
    name: "Pub Street",
    filters: ["culture"],
    category: "Street of bars & restaurants",
    city: "Siem Reap",
    province: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "Siem Reap's street of bars and restaurants, by the Old Market.",
    summary:
      "A short street in the centre of Siem Reap, lined with bars and restaurants. The Old Market sits between Pub Street and the Siem Reap River, so the two are easy to visit together.",
    highlights: ["Next to the Old Market", "Bars and restaurants side by side", "A short tuk-tuk ride from most hotels in town"],
    media: [
      video("6JeYIbouaF8", "[4K] Walking in Siem Reap: Pub Street at night", "Wandering Around"),
      video("CLTI1DwKugE", "Walk through Pub Street, Siem Reap, Cambodia", "luxs"),
      video("o5Lk03_av9c", "Siem Reap: Pub Street at night (June 2025)", "Asia Unscripted"),
    ],
    mapQuery: "Pub Street, Siem Reap, Cambodia",
    sources: [{ label: "Wikipedia: Siem Reap (Markets)", url: "https://en.wikipedia.org/wiki/Siem_Reap" }],
  },
  {
    id: "haven-siem-reap",
    type: "restaurant",
    name: "HAVEN",
    filters: ["restaurants", "gems"],
    category: "Training restaurant",
    cuisine: "Cambodian, Asian and Western, with many vegetarian and vegan dishes",
    city: "Siem Reap",
    province: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "A training restaurant for young Cambodians, in a garden and a traditional Khmer house.",
    summary:
      "HAVEN opened in 2011 as a training restaurant and social enterprise for disadvantaged young adults. Meals are served in a tropical garden or a traditional Khmer house, and the money goes into the trainees' programme.",
    highlights: ["Cambodian favourites such as amok and lok lak", "Many vegetarian (V) and vegan (VG) dishes", "Prices include 10% VAT; no service charge is added"],
    media: [],
    mapQuery: "HAVEN restaurant, Chocolate Road, Siem Reap",
    priceRange: "Starters US$4.00–5.75 · mains US$7.25–18.00 (10% VAT included)",
    reservations: "Book on the official website (havencambodia.com).",
    hours: {
      timeZone: TZ,
      periods: [{ days: [0, 2, 3, 4, 5, 6], open: "10:00", close: "22:00" }],
      lines: ["Tuesday – Sunday: 10:00 AM – 10:00 PM (kitchen closes 9:30 PM)", "Monday: closed"],
      note: "Closed on 31 December and 1 January.",
      source: HAVEN_HOME,
    },
    menu: {
      note: "Breakfast dishes are served 10 AM – 4 PM. Prices are printed in US dollars and riel and include 10% VAT. Card, QR and cash accepted.",
      source: HAVEN_MENU,
      sections: [
        {
          title: "Starters & snacks",
          items: [
            { name: "Salt & pepper calamari", price: usdRiel("5.75", "23,000"), detail: "with lime mayonnaise" },
            { name: "Mixed satays", price: usdRiel("5.75", "23,000"), detail: "chicken and pork, peanut sauce · vegan with tempeh" },
            { name: "Vegetable tempura", price: usdRiel("5.00", "20,000") },
            { name: "Fresh vegetable spring rolls (VG)", price: usdRiel("4.50", "18,000"), detail: "4 pieces" },
            { name: "Fried vegetable spring rolls (VG)", price: usdRiel("4.50", "18,000"), detail: "4 pieces" },
            { name: "Spicy fried corn (VG)", price: usdRiel("4.00", "16,000") },
          ],
        },
        {
          title: "Salads",
          items: [
            { name: "Spicy beef salad", price: usdRiel("7.00", "28,000") },
            { name: "Banana flower salad", price: usdRiel("6.00", "24,000"), detail: "with chicken · vegan with tofu" },
            { name: "Caesar salad", price: usdRiel("8.50", "34,000") },
          ],
        },
        {
          title: "Soups",
          items: [
            { name: "Somlor m'chou kroeung", price: usdRiel("6.75", "27,000"), detail: "morning glory sour soup with beef" },
            { name: "Pumpkin soup (V)", price: usdRiel("6.00", "24,000") },
            { name: "Gazpacho (VG)", price: usdRiel("6.00", "24,000") },
          ],
        },
        {
          title: "Cambodian & Asian favourites",
          items: [
            { name: "Khmer amok", price: usdRiel("7.50", "30,000"), detail: "fish or chicken coconut curry · vegan with tofu" },
            { name: "Khmer lok lak", price: usdRiel("8.00", "32,000"), detail: "beef or chicken with Kampot pepper" },
            { name: "Khmer curry", price: usdRiel("7.50", "30,000"), detail: "chicken or beef" },
            { name: "Fried rice seafood", price: usdRiel("8.50", "34,000") },
            { name: "Vegetable-ginger-tempeh (VG)", price: usdRiel("7.25", "29,000") },
            { name: "Fried ginger chicken", price: usdRiel("7.25", "29,000") },
            { name: "Chicken orange-ginger", price: usdRiel("7.25", "29,000") },
          ],
        },
        {
          title: "Specials",
          items: [
            { name: "Beef tenderloin with Kampot pepper & red wine sauce", price: usdRiel("18.00", "72,000"), detail: "200 g" },
            { name: "Fish filet with green mango", price: usdRiel("8.75", "35,000") },
            { name: "Chef's pork ribs", price: usdRiel("11.00", "44,000") },
            { name: "Fried Kampot pepper seafood", price: usdRiel("10.75", "43,000") },
            { name: "Hoisin tempeh & mango slaw (VG)", price: usdRiel("9.00", "36,000") },
          ],
        },
        {
          title: "Western favourites",
          items: [
            { name: "Cordon bleu", price: usdRiel("9.50", "38,000"), detail: "pork or chicken" },
            { name: "Schnitzel", price: usdRiel("9.00", "36,000"), detail: "pork or chicken" },
            { name: "Vegetarian Züri Gschnetzlets (V)", price: usdRiel("9.50", "38,000") },
            { name: "Pasta verde with anise basil (VG)", price: usdRiel("7.75", "31,000") },
            { name: "HAVEN cheese burger", price: usdRiel("9.50", "38,000") },
            { name: "HAVEN pumpkin burger (V)", price: usdRiel("8.00", "32,000") },
          ],
        },
        {
          title: "Breakfast (10 AM – 4 PM)",
          items: [
            { name: "Eggs Benedict with smoked bacon", price: usdRiel("6.00", "24,000") },
            { name: "Eggs Florentine (V)", price: usdRiel("5.25", "21,000") },
            { name: "Apple-cinnamon pancakes (V)", price: usdRiel("6.00", "24,000") },
            { name: "Chef's omelette", price: usdRiel("6.00", "24,000") },
            { name: "Breakfast sandwich", price: usdRiel("9.00", "36,000") },
          ],
        },
        {
          title: "Desserts",
          items: [
            { name: "Vegan spiced carrot cake (VG)", price: usdRiel("4.50", "18,000") },
            { name: "Chocolate cake (V)", price: usdRiel("5.00", "20,000"), detail: "with jasmine flower ice cream" },
            { name: "Banana in coconut milk (VG)", price: usdRiel("4.00", "16,000") },
            { name: "Ice cream or sorbet, per scoop", price: usdRiel("2.50", "10,000") },
          ],
        },
        {
          title: "Drinks",
          items: [
            { name: "Fresh watermelon juice", price: usdRiel("2.75", "11,000") },
            { name: "Fresh young coconut", price: usdRiel("2.00", "8,000") },
            { name: "Shakes", price: "US$3.00–3.25 · 12,000–13,000 riel" },
            { name: "Espresso / Americano / Latte", price: "US$1.50 / 2.00 / 2.50" },
            { name: "Tea in a pot", price: usdRiel("2.50", "10,000") },
            { name: "Anchor draft beer", price: usdRiel("1.50", "6,000") },
            { name: "Local craft beer (bottle)", price: usdRiel("4.00", "16,000") },
            { name: "Cocktails", price: usdRiel("4.50", "18,000") },
          ],
        },
      ],
    },
    contact: {
      address: "Chocolate Road, Sangkat Sala Kamreuk, Siem Reap",
      phone: ["+855 78 34 24 04"],
      email: "eat@havencambodia.com",
      website: "https://havencambodia.com/",
    },
    sources: [HAVEN_HOME, HAVEN_MENU],
  },
  {
    id: "kommune-phnom-penh",
    type: "restaurant",
    name: "Kommune (Shangri-La Phnom Penh)",
    filters: ["restaurants"],
    category: "Hotel restaurant",
    cuisine: "Khmer sharing dishes, Asian favourites, grills and Western comfort food",
    city: "Phnom Penh",
    province: "Phnom Penh",
    country: "Cambodia",
    countryId: "116",
    tagline: "The Shangri-La's market-style dining room, with a Khmer kitchen section.",
    summary:
      "Kommune is the dining and social space of the Shangri-La hotel in Phnom Penh, inspired by the city's markets. The menu has Khmer sharing dishes next to Asian favourites, grills and Western comfort food.",
    highlights: ["\"Sharing from the Khmer kitchen\" section", "Vegan and plant-based dishes", "Prices exclude 7% service charge and 10% VAT"],
    media: [],
    mapQuery: "Kommune, Shangri-La Phnom Penh",
    priceRange: "Most dishes US$9–18, plus 7% service charge and 10% VAT (menu of May 2025)",
    menu: {
      note: "This menu is dated 7 May 2025, the latest one on the hotel's site that we could read, so prices may have changed. All prices are in US$ and exclude a 7% service charge and 10% VAT.",
      source: KOMMUNE_MENU,
      sections: [
        {
          title: "Sharing from the Khmer kitchen",
          items: [
            { name: "Khmer vegetable curry", price: "US$10" },
            { name: "Chha trop dott", price: "US$12", detail: "grilled eggplant with minced pork" },
            { name: "Kari sach moan", price: "US$13", detail: "Cambodian chicken curry" },
            { name: "Fish amok", price: "US$14" },
            { name: "Sach ko lok lak", price: "US$14", detail: "beef with Kampot black pepper" },
            { name: "Wok-fried seafood with green Kampot pepper", price: "US$16" },
          ],
        },
        {
          title: "Appetizers",
          items: [
            { name: "Koung rom bonkear", price: "US$9", detail: "fresh prawn spring rolls" },
            { name: "Pulled pork bao", price: "US$9" },
            { name: "Brohet trei kroeung", price: "US$9", detail: "Khmer fish cake" },
            { name: "Tuna tataki", price: "US$10" },
            { name: "Tiger prawns thermidor", price: "US$14" },
          ],
        },
        {
          title: "Soups",
          items: [
            { name: "Gham gnov sach moan", price: "US$10", detail: "Khmer spicy chicken sour soup" },
            { name: "Mushroom soup", price: "US$10" },
            { name: "Samlor korkor", price: "US$10", detail: "Khmer vegetable soup" },
            { name: "Prawn and coconut bisque", price: "US$12" },
          ],
        },
        {
          title: "Salads",
          items: [
            { name: "Nhoam kroch thlong", price: "US$10", detail: "prawn and pomelo" },
            { name: "Nhoam sach ko", price: "US$10", detail: "roasted beef salad" },
            { name: "Kommune Caesar salad", price: "US$10" },
            { name: "Avocado quinoa salad", price: "US$10" },
          ],
        },
        {
          title: "Asian favourites",
          items: [
            { name: "Nasi lemak", price: "US$11" },
            { name: "Mee mamak", price: "US$11" },
            { name: "Char koay teow", price: "US$12" },
            { name: "Hainan chicken rice", price: "US$12" },
            { name: "Kung pao chicken", price: "US$12" },
            { name: "Mapo tofu", price: "US$12" },
            { name: "Chicken curry kapitan", price: "US$13" },
            { name: "Beef rendang", price: "US$15" },
          ],
        },
        {
          title: "From the grill (with 1 side dish)",
          items: [
            { name: "Ayam bakar", price: "US$11", detail: "grilled Javanese chicken" },
            { name: "Malay satay platter", price: "US$12", detail: "chicken or pork, 6 pieces" },
            { name: "Grilled seabass in banana leaves", price: "US$13" },
            { name: "BBQ pork ribs", price: "US$18" },
          ],
        },
        {
          title: "Comfort choices",
          items: [
            { name: "Pulled pork banh mi", price: "US$11" },
            { name: "Spaghetti aglio olio e peperoncino", price: "US$12" },
            { name: "BBQ chicken panini", price: "US$12" },
            { name: "Kommune club", price: "US$13" },
            { name: "Linguine carbonara", price: "US$13" },
            { name: "Classic fish and chips", price: "US$14" },
            { name: "Wagyu beef burger", price: "US$14" },
          ],
        },
        {
          title: "Vegan & plant-based",
          items: [
            { name: "Vegan poke bowl", price: "US$8" },
            { name: "Coconut pumpkin soup", price: "US$9" },
            { name: "Massaman tofu curry", price: "US$10" },
          ],
        },
        {
          title: "Desserts",
          items: [
            { name: "Apple frangipane tart", price: "US$5" },
            { name: "Kampot pepper coconut crème brûlée", price: "US$5" },
            { name: "Chech khtis", price: "US$6", detail: "banana and sago in coconut milk" },
            { name: "Chocolate coconut rum cake", price: "US$7" },
            { name: "Burnt Basque cheesecake", price: "US$7" },
          ],
        },
      ],
    },
    sources: [KOMMUNE_MENU],
  },
  {
    id: "onederz-siem-reap",
    type: "hotel",
    name: "Onederz Siem Reap",
    filters: ["hotels"],
    category: "Social hotel & hostel",
    city: "Siem Reap",
    province: "Siem Reap",
    country: "Cambodia",
    countryId: "116",
    tagline: "Dorm beds and private rooms with four pools, a 2-minute walk from Pub Street.",
    summary:
      "A social hotel and hostel with four pools, a restaurant and bar, and reception open 24 hours. Pub Street is a 2-minute walk away and Angkor Wat about 15 minutes by tuk-tuk.",
    highlights: ["4 pools, open 7 AM – 10 PM", "Restaurant & bar, open daily", "24-hour reception"],
    media: [],
    mapQuery: "Onederz Siem Reap",
    rooms: {
      names: [
        "Standard Double · 2 guests, double bed",
        "Standard Twin · 2 guests, 2 single beds",
        "Deluxe Twin · 2 guests, double bed + single bed",
        "Deluxe Triple · 3 guests, double bed + single bed",
        "Superior Double Balcony · 2 guests, double bed",
        "Superior Twin Balcony · 2 guests, 2 single beds",
        "Superior Double @WW · 2 guests, double bed",
        "Superior Twin @WW · 2 guests, 2 single beds",
        "Superior 6 beds @GW · mixed or female only",
        "4-bed dormitory · mixed or female only",
        "6-bed dormitory · mixed or female only",
        "12-bed dormitory · mixed",
      ],
      note: "Private rooms: own bathroom, air conditioning, TV, kettle, hair dryer, safe. Dorms: pod-style bunks with lamp, socket and shelf, big lockers with padlocks; bathrooms are outside the room. Stairs only, no lift.",
      source: ONEDERZ_SR,
    },
    bookingUrl: "https://www.onederz.com/siem-reap/",
    amenities: ["4 pools (7 AM – 10 PM)", "Restaurant & bar", "24-hour reception", "Free Wi-Fi", "Stairs only (no lift)"],
    contact: { phone: ["+855 97 211 7100", "+855 63 963 525"], email: "onederzsiemreap@gmail.com", website: "https://www.onederz.com/siem-reap/" },
    sources: [ONEDERZ_SR],
  },
  {
    id: "onederz-phnom-penh",
    type: "hotel",
    name: "Onederz Phnom Penh",
    filters: ["hotels"],
    category: "Social hotel & hostel",
    city: "Phnom Penh",
    province: "Phnom Penh",
    country: "Cambodia",
    countryId: "116",
    tagline: "Dorm beds and private rooms, with a rooftop pool near the Riverside.",
    summary:
      "A social hotel and hostel with its pool, restaurant and bar on the roof. The Riverside and the Night Market are a 5-minute walk, and the Royal Palace is 10 minutes by tuk-tuk.",
    highlights: ["Rooftop pool, open 7 AM – 10 PM", "Rooftop restaurant & bar", "24-hour reception and an elevator"],
    media: [],
    mapQuery: "Onederz Phnom Penh",
    rooms: {
      names: [
        "Budget Double (Annex) · 2 guests, double bed",
        "Standard Double (Main) · 2 guests, double bed",
        "Standard Twin (Main) · 2 guests, 2 single beds",
        "Triple Room (Main) · 3 guests, double bed + single bed",
        "4-bed dormitory (Main) · mixed or female only",
        "6-bed dormitory (Main) · mixed or female only",
        "10-bed dormitory (Main) · mixed",
        "18-bed dormitory (Main) · mixed",
        "12-bed dormitory (Annex) · mixed or female only",
        "18-bed dormitory (Annex) · mixed",
      ],
      note: "Private rooms: own bathroom, air conditioning, TV, kettle, hair dryer, safe. Dorms: pod-style bunks with lamp, socket and shelf, big lockers with padlocks; bathrooms are outside the room.",
      source: ONEDERZ_PP,
    },
    bookingUrl: "https://www.onederz.com/phnom-penh/",
    amenities: ["Rooftop pool (7 AM – 10 PM)", "Rooftop restaurant & bar", "24-hour reception", "Elevator", "Free Wi-Fi"],
    contact: { phone: ["+855 86 911 284", "+855 23 982 822"], website: "https://www.onederz.com/phnom-penh/" },
    sources: [ONEDERZ_PP],
  },
  {
    id: "knai-bang-chatt",
    type: "hotel",
    name: "Knai Bang Chatt",
    filters: ["hotels"],
    category: "Boutique resort",
    city: "Kep",
    province: "Kep",
    country: "Cambodia",
    countryId: "116",
    tagline: "Eighteen rooms in restored 1960s villas by the sea.",
    summary:
      "Villas from the 1960s New Khmer Architecture period of Vann Molyvann, restored with the French architect Françoise Lavielle, with eighteen rooms facing the sea at Kep. For every international booking the resort plants ten mangrove seedlings with Marine Conservation Cambodia.",
    highlights: ["Eighteen rooms in heritage villas", "Restaurant with seafood, steaks, vegetarian and vegan dishes", "Spa, ocean-view yoga and wellness retreats"],
    media: [],
    mapQuery: "Knai Bang Chatt, Kep, Cambodia",
    rooms: {
      names: [
        "The Suite · 80 m², Brown Villa: lounge, Jacuzzi-style bathtub, private ocean terrace",
        "Superior rooms · from 38 m², Red Villa: by the pool, terrace over the water",
        "Classic rooms · garden views, the ocean on the horizon",
        "Twin rooms · one shares a terrace with a superior double",
        "Single rooms · Icon Villa: private terrace with garden and sea view",
      ],
      source: KBC,
    },
    bookingUrl: "https://knaibangchatt.com/",
    amenities: ["Restaurant (seafood, steaks, vegetarian and vegan)", "Cooking classes", "Spa and wellness", "Pool"],
    contact: { website: "https://knaibangchatt.com/" },
    sources: [KBC],
  },
];

export const tripVenuesById = new Map(tripVenues.map((p) => [p.id, p]));

/** Which answers a checked hotel suits (planner choice): stay types and budget levels. */
export const stayFit: Record<string, { types: ("hotel" | "resort" | "hostel" | "guesthouse")[]; tiers: Budget[] }> = {
  "onederz-siem-reap": { types: ["hostel", "hotel", "guesthouse"], tiers: ["economy", "moderate"] },
  "onederz-phnom-penh": { types: ["hostel", "hotel", "guesthouse"], tiers: ["economy", "moderate"] },
  "knai-bang-chatt": { types: ["resort", "hotel"], tiers: ["luxury"] },
  "raffles-le-royal": { types: ["hotel", "resort"], tiers: ["luxury"] },
  "raffles-grand-hotel-dangkor": { types: ["hotel", "resort"], tiers: ["luxury"] },
};
