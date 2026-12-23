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
│   │   ├── WorldExplorer.astro      map box, country name, place pins, photo strip
│   │   ├── WorldMap.astro           the SVG map + guide dots
│   │   └── CountryTooltip.astro     hover card (photo + name)
│   ├── SearchBar.astro           └ hotel/restaurant search (in the hero)
│   ├── SuggestedForYou.astro  seasonal picks under the hero (Cambodia first)
│   ├── explore/               Explore the World: ExploreWorld (section + filters), ExploreCard, PlaceDetail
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
