/* =============================================================
   ALL PLACES (for the Search page)
   One list of every place on the site, built from the data that
   already exists, so nothing is written twice:
   - Cambodia: featured + "More places" (places.ts)
   - other countries: map places (countries.ts) + guide text and
     videos (guides.ts)
   ============================================================= */
import { countries } from "./countries";
import { featuredPlaces, morePlaces } from "./places";
import { guidesById } from "./guides";

export interface SearchPlace {
  name: string;
  countryId: string;
  country: string;
  area: string;
  summary: string;
  image: string;
  imageAlt: string;
  kind: "icon" | "gem";
  video?: string;
}

/* Cambodia places that are not on the map: famous sight or hidden gem? */
const cambodiaKinds: Record<string, "icon" | "gem"> = {
  "Angkor Temples": "icon",
  "Royal Palace": "icon",
  "Kep Beach": "gem",
  "Bayon Temple": "icon",
  "Bokor Mountain": "gem",
  "Tonlé Sap Lake": "gem",
  "Bamboo Train": "gem",
  "Bou Sra Waterfall": "gem",
  "Phnom Kulen": "gem",
  "Banteay Srei": "icon",
  "Koh Rong Sanloem": "gem",
};

export const allPlaces: SearchPlace[] = countries.flatMap((country): SearchPlace[] => {
  if (country.id === "116") {
    return [...featuredPlaces, ...morePlaces].map((p) => ({
      name: p.name,
      countryId: country.id,
      country: country.name,
      area: p.province,
      summary: p.summary,
      image: p.image,
      imageAlt: p.imageAlt,
      kind: cambodiaKinds[p.name] ?? "icon",
      video: p.video,
    }));
  }
  const guide = guidesById.get(country.id);
  return country.places.map((p) => {
    const text = guide?.places[p.name];
    return {
      name: p.name,
      countryId: country.id,
      country: country.name,
      area: text?.area ?? country.name,
      summary: text?.summary ?? "",
      image: p.image ?? country.image,
      imageAlt: text?.imageAlt ?? p.name,
      kind: p.kind,
      video: text?.video,
    };
  });
});
