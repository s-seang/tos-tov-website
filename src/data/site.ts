/* =============================================================
   SITE DATA
   Brand text, navigation, social links and photo credits.
   ============================================================= */
import type { PhotoCredit, SocialLink } from "@/types";

/* ---------- Brand ---------- */
export const site = {
  name: "Tos Tov",
  nameKhmer: "តោះទៅ", // "Let's go"
  domain: "www.tostov.com",
  heroTitle: "Kingdom of Wonder",
  heroSubtitle:
    "Find temples, islands and mountain towns across Cambodia, then book where you'll sleep and eat.",
};

/* ---------- Top icon navigation ---------- */
export const navItems = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Search places", href: "/search", icon: "search" },
  { label: "Hotels", href: "/hotels", icon: "bed" },
  { label: "Restaurants", href: "/restaurants", icon: "bowl" },
  { label: "Contact", href: "/contact", icon: "phone" },
] as const;

/* ---------- Social links (video / CTA block) ---------- */
export const socialLinks: SocialLink[] = [
  { label: "YouTube", handle: "Tos Tov Cambodia", href: "#", icon: "youtube" },
  { label: "Instagram", handle: "@tostov.kh", href: "#", icon: "instagram" },
  { label: "Facebook", handle: "Tos Tov Travel", href: "#", icon: "facebook" },
];

/* ---------- Photo credits (Wikimedia Commons) ---------- */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const photoCredits: PhotoCredit[] = [
  { image: "Angkor Wat in golden light (hero background)", author: "Radek Kucharski", license: "CC BY 2.0", source: commons("Angkor_Wat_Reflection_(46810498612).jpg") },
  { image: "Koh Kong Island", author: "Christiane Bender", license: "CC BY 2.0", source: commons("2015_0319_174425_KohKongIsland_Strandidylle.jpg") },
  { image: "Tatai River", author: "Wikirictor", license: "CC BY-SA 4.0", source: commons("Tatai_River,_Cambodia.jpg") },
  { image: "Angkor Wat", author: "Bjørn Christian Tørrissen", license: "CC BY-SA 4.0", source: commons("Angkor_Wat.jpg") },
  { image: "Ta Prohm", author: "Wikimedia Commons contributor", license: "CC BY 4.0", source: commons("Ta_Prohm_(III).jpg") },
  { image: "Royal Palace", author: "Flickr contributor", license: "CC BY 2.0", source: commons("Le_Palais_Royal_(Phnom_Penh)_(6997773481).jpg") },
  { image: "Kep Beach", author: "PsamatheM", license: "CC BY-SA 4.0", source: commons("06-Kep_Beach_Cambodia-nX-19.jpg") },
  { image: "Bayon", author: "Diego Delso", license: "CC BY-SA 3.0", source: commons("Bayon,_Angkor_Thom,_Camboya,_2013-08-17,_DD_37.JPG") },
  { image: "Bokor", author: "Matnkat", license: "CC BY 2.5", source: commons("Bokor_palace_hotel_Cambodia.jpg") },
  { image: "Tonlé Sap", author: "Christophe95", license: "CC BY-SA 4.0", source: commons("Floating_village_on_the_Tonlé_Sap_3.jpg") },
  { image: "Bamboo train", author: "Henry Flower", license: "CC BY-SA 3.0", source: commons("Norrydisassembled01.JPG") },
  { image: "Bou Sra", author: "Dtfman", license: "CC BY-SA 3.0", source: commons("Bou_Sra_Waterfall,_Mondulkiri,_Cambodia.jpg") },
  { image: "Phnom Kulen", author: "Flickr contributor", license: "CC BY 2.0", source: commons("PhnomKulen.jpg") },
  { image: "Banteay Srei", author: "Tsui", license: "CC BY-SA 3.0", source: commons("Banteay_Srei_full2.jpg") },
  { image: "Koh Rong Sanloem", author: "Wikirictor", license: "CC BY-SA 3.0", source: commons("Koh_Rong_Sanloem_estuary.jpg") },
  { image: "Fish amok", author: "sharonang (Pixabay)", license: "CC0", source: commons("Fish_Amok_with_Rice.jpg") },

  /* World map countries */
  { image: "Wat Arun, Thailand", author: "Mastertongapollo", license: "CC BY-SA 4.0", source: commons("เจดีย์ประธานทรงปรางค์วัดอรุณ2.jpg") },
  { image: "Ha Long Bay, Vietnam", author: "Taewangkorea", license: "CC BY-SA 4.0", source: commons("Ha_Long_Bay_in_2019.jpg") },
  { image: "Luang Prabang, Laos", author: "松岡明芳", license: "CC BY-SA 3.0", source: commons("Phou_si_Luang_Prabang_Laos_プーシーの丘_ラオス・ルアンプラバーン_DSCF6777.jpg") },
  { image: "Mount Fuji, Japan", author: "Suicasmo", license: "CC BY-SA 4.0", source: commons("View_of_Mount_Fuji_from_Ōwakudani_20211202.jpg") },
  { image: "Eiffel Tower, France", author: "Benh LIEU SONG", license: "Public domain", source: commons("Tour_Eiffel_Wikimedia_Commons_(cropped).jpg") },
  { image: "Colosseum, Italy", author: "Wikimedia Commons contributor", license: "CC BY-SA 4.0", source: commons("Colosseo_2020.jpg") },
  { image: "Grand Canyon, USA", author: "Lennart Sikkema", license: "CC BY 3.0", source: commons("Canyon_River_Tree_(165872763).jpeg") },
  { image: "Christ the Redeemer, Brazil", author: "Arne Müseler", license: "CC BY-SA 3.0 DE", source: commons("Christ_the_Redeemer_-_Cristo_Redentor.jpg") },
  { image: "Christ over Rio (Brazil background)", author: "Artyominc", license: "CC BY-SA 3.0", source: commons("Christ_on_Corcovado_mountain.JPG") },
  { image: "Mont-Saint-Michel from the air (France background)", author: "Amaustan", license: "CC BY-SA 4.0", source: commons("Mont-Saint-Michel_vu_du_ciel.jpg") },
  { image: "Giza, Egypt", author: "KennyOMG", license: "CC BY-SA 4.0", source: commons("Pyramids_of_the_Giza_Necropolis.jpg") },
  { image: "Sydney Opera House, Australia", author: "Matthew Field", license: "CC BY-SA 3.0", source: commons("Sydney_opera_house_side_view.jpg") },
  { image: "Taj Mahal, India", author: "Yann; edited by Jim Carter", license: "CC BY-SA 4.0", source: commons("Taj_Mahal_(Edited).jpeg") },
  { image: "Machu Picchu, Peru", author: "Draceane", license: "CC BY-SA 4.0", source: commons("Machu_Picchu,_2023_(012).jpg") },
];
