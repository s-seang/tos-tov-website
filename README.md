# Tos Tov (តោះទៅ) — Cambodia travel site

Built with **Astro + TypeScript**.

```bash
npm install      # once
npm run dev      # open http://localhost:4321
npm run build    # type-check + build to dist/
node dist/server/entry.mjs   # run the built site (pages + booking API)
```

### Booking, flights and opening hours (server keys)

The trip planner's "Book this trip" section and live opening hours call
three services from the small server routes in `src/pages/api/`. Copy
`.env.example` to `.env` and add the keys (never commit `.env`):

| Key | What it does | Where to get it |
| --- | --- | --- |
| `DUFFEL_ACCESS_TOKEN` | Live flight fares from the traveller's airport, and tickets | app.duffel.com → Developers → Access tokens (`duffel_test_…` = test mode) |
| `STRIPE_SECRET_KEY` | Card payment (Stripe Checkout) | dashboard.stripe.com/test/apikeys (`sk_test_…` = test mode, card 4242 4242 4242 4242) |
| `GOOGLE_MAPS_API_KEY` | Opening hours, phone and website of each place | Google Cloud console → enable "Places API (New)" → API key |
| `ADMIN_PASSWORD` | Locks your team's order list at `/admin/orders` (user name `admin`) | Choose a long random password |

**Tos Tov as the agency.** The traveller pays Tos Tov once (Stripe) for
everything they tick: flights, hotels, restaurant tables and entrance
tickets. Flights are booked automatically with Duffel right after payment
(if the airline refuses, only the flight part is refunded). Hotels, tables
and tickets go to `/admin/orders`, where your team books each one and marks
it "Booked" with its confirmation number. Hotels are charged at the plan's
estimate; refund the difference if the room costs less, and ask the
traveller before paying more. Your service fee and table fee are set in
`src/data/agency.ts` (both 0 now). Paid orders are saved as files in
`./orders` (or `ORDERS_DIR`): keep that folder private and backed up, and
use a database instead on hosts without a lasting disk.

Without a key the site still works: that part shows a clear "isn't set up
yet" message, or keeps its Google Maps links. Hosting needs Node (the
`@astrojs/node` adapter); for Vercel or Netlify swap the adapter in
`astro.config.mjs`.

## Where things are

```
src/
├── pages/index.astro          ← the home page: lists the sections in order
├── layouts/BaseLayout.astro   ← <head>, fonts, global CSS
├── components/                ← one file per section
│   ├── Header.astro           1. logo, icon nav, language switch
│   ├── Hero.astro             2. Angkor Wat photo + title + world map
│   ├── world/                    └ the interactive world map
│   │   ├── WorldExplorer.astro      map box, country name, place pins, photo strip
│   │   ├── WorldMap.astro           the SVG map + guide dots
│   │   └── CountryTooltip.astro     hover card (photo + name)
│   ├── SearchBar.astro           └ hotel/restaurant search (in the hero)
│   ├── SuggestedForYou.astro  seasonal picks under the hero (Cambodia first)
│   ├── explore/               Explore the World: ExploreWorld (section + filters), ExploreCard, PlaceDetail
│   ├── plan/TripPlanner.astro trip planner: questionnaire + itinerary options (/plan/<country>)
│   ├── FeaturedPlaces.astro   3. the 3 overlapping cards
│   ├── PlaceCard.astro           └ one card
│   ├── MorePlaces.astro       4. "More places" carousel
│   ├── StayAndEat.astro       5. hotels + restaurants to book
│   ├── VideoCta.astro         6. video + social links
│   ├── Footer.astro           7. website address + photo credits
│   ├── CountryGuide.astro     guide for one country (top 3, hidden gems, stay & eat)
│   ├── GuideStayEat.astro        └ real areas to stay + food spots
│   ├── VideoDialog.astro      pop-up video player (YouTube)
│   ├── BookingDialog.astro    pop-up booking form
│   └── Icon.astro             SVG icons
├── scripts/                   ← browser logic (TypeScript)
│   ├── world/                 world map behaviour
│   │   ├── index.ts           open / close (start here)
│   │   ├── data.ts            country data from the page
│   │   ├── tooltip.ts         hover card
│   │   ├── zoom.ts            zooms the map in, pins + photo strip (linked)
│   │   └── backdrop.ts        hero background photo swap
│   ├── search.ts              filters Stay & eat by province
│   ├── carousel.ts            arrow buttons for the carousel
│   ├── suggest.ts             picks this month's countries in the browser
│   ├── explore.ts             Explore filters + hover video previews
│   ├── plan/                  trip planner: index.ts (questionnaire), model.ts (itineraries, budget), view.ts (HTML)
│   ├── placeDetail.ts         place page gallery + "open now" from published hours
│   ├── booking.ts             opens/submits the booking pop-up
│   ├── guide.ts               switches the country guide under the map
│   └── video.ts               opens the video pop-up
├── data/                      ← ALL text content — edit here
│   ├── site.ts                brand, nav, social links, credits
│   ├── countries.ts           countries on the world map (add more here)
│   ├── places.ts              Cambodia: featured + carousel places, provinces, videos
│   ├── seasonal.ts            "Suggested for You": countries, seasons, rows by province/city
│   ├── explore.ts             Explore places: verified facts only, with sources (pages: /explore/<id>)
│   ├── guides.ts              other countries' guides: text, videos, stay + eat
│   ├── trips.ts               trip planner: start city, places + interests, cost ESTIMATES
│   ├── tripVenues.ts          trip planner only: checked restaurants (menus), hotels (room types), Pub Street
│   └── listings.ts            hotels + restaurants (samples)
├── styles/
│   ├── tokens.css             colors, fonts, sizes (change once, applies everywhere)
│   └── global.css             reset + shared .button / .container
├── lib/worldMap.ts            turns map data into SVG at build time
├── lib/trip.ts                builds each country's trip-planner data + route map at build time
└── types.ts                   TypeScript shapes for the data
public/images/                 photos (Wikimedia Commons, credited in footer)
```

## Still to do
- Hotels/restaurants in `data/listings.ts` are samples — replace with real partners.
- `booking.ts` has a `TODO` where the form should be sent to your booking API.
- Put your YouTube link in `VideoCta.astro` (`VIDEO_URL`) and social links in `data/site.ts`.
- The EN / ខ្មែរ switch is visual only for now.
# tos-tov-website
