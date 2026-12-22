# Tos Tov (តោះទៅ) — Cambodia travel site

Built with **Astro + TypeScript**.

```bash
npm install      # once
npm run dev      # open http://localhost:4321
npm run build    # type-check + build to dist/
```

## Where things are

```
src/
├── pages/index.astro          ← the home page: lists the sections in order
├── layouts/BaseLayout.astro   ← <head>, fonts, global CSS
├── components/                ← one file per section
│   ├── Header.astro           1. logo, icon nav, language switch
│   ├── Hero.astro             2. Angkor Wat photo + title + world map
│   ├── world/                    └ the interactive world map
│   │   ├── WorldExplorer.astro      map + card, slide-left layout
│   │   ├── WorldMap.astro           the SVG map + guide dots
│   │   ├── CountryTooltip.astro     hover card (photo + name)
│   │   └── CountryCard.astro        card after a click: zoomed map, places, details
│   ├── SearchBar.astro           └ hotel/restaurant search (in the hero)
│   ├── FeaturedPlaces.astro   3. the 3 overlapping cards
│   ├── PlaceCard.astro           └ one card
│   ├── MorePlaces.astro       4. "More places" carousel
│   ├── StayAndEat.astro       5. hotels + restaurants to book
│   ├── VideoCta.astro         6. video + social links
│   ├── Footer.astro           7. website address + photo credits
│   ├── BookingDialog.astro    pop-up booking form
│   └── Icon.astro             SVG icons
├── scripts/                   ← browser logic (TypeScript)
│   ├── world/                 world map behaviour
│   │   ├── index.ts           open / close (start here)
│   │   ├── data.ts            country data from the page
│   │   ├── tooltip.ts         hover card
│   │   ├── countryCard.ts     zoom, place dots, filters, details
│   │   └── backdrop.ts        hero background photo swap
│   ├── search.ts              filters Stay & eat by province
│   ├── carousel.ts            arrow buttons for the carousel
│   └── booking.ts             opens/submits the booking pop-up
├── data/                      ← ALL text content — edit here
│   ├── site.ts                brand, nav, social links, credits
│   ├── countries.ts           countries on the world map (add more here)
│   ├── places.ts              featured + carousel places, provinces
│   └── listings.ts            hotels + restaurants (samples)
├── styles/
│   ├── tokens.css             colors, fonts, sizes (change once, applies everywhere)
│   └── global.css             reset + shared .button / .container
├── lib/worldMap.ts            turns map data into SVG at build time
└── types.ts                   TypeScript shapes for the data
public/images/                 photos (Wikimedia Commons, credited in footer)
```

## Still to do
- Hotels/restaurants in `data/listings.ts` are samples — replace with real partners.
- `booking.ts` has a `TODO` where the form should be sent to your booking API.
- Put your YouTube link in `VideoCta.astro` (`VIDEO_URL`) and social links in `data/site.ts`.
- The EN / ខ្មែរ switch is visual only for now.
# tos-tov-website
