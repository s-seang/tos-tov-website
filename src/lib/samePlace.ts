/* =============================================================
   SAME PLACE?
   The home page shows each place once. Different lists name the same
   place a little differently ("Angkor Temples" / "Angkor Wat",
   "Bayon Temple" / "Bayon", "Bamboo Train (Norry)" / "Bamboo Train"),
   so names are compared by a simple key.
   ============================================================= */

/** Words that don't tell places apart */
const FILLER = new Set(["the", "temple", "temples", "national", "park"]);

/** "Bamboo Train (Norry)" -> "bamboo train", "Angkor Temples" -> "angkor" */
export function placeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // é -> e
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !FILLER.has(w))
    .join(" ");
}

/** True if a place name matches any name already shown */
export function alreadyShown(name: string, shown: Iterable<string>): boolean {
  const key = placeKey(name);
  if (!key) return false;
  for (const other of shown) {
    const k = placeKey(other);
    if (k && (k === key || k.startsWith(`${key} `) || key.startsWith(`${k} `))) return true;
  }
  return false;
}
