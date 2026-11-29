import type { Chip } from "./chips.ts";
import { GEOHASH_MAX, GEOHASH_MIN, NEAREST_ID, parseLive, sceneFor } from "./geohashing.ts";

/** The live numbers of each step. `live` is { level, search } of the slider and the switch. */
export function geohashingChips(step: number, live: unknown): readonly Chip[] {
  const { level, search } = parseLive(live);
  const s = sceneFor(step, level, search);
  const tilesChip: Chip = { label: { en: "Tiles", bn: "টাইল" }, value: `${s.tiles}`, icon: "globe" };
  const lengthChip: Chip = { label: { en: "Code length", bn: "কোডের দৈর্ঘ্য" }, value: `${s.level}`, icon: "hops" };
  if (step <= 1) return [tilesChip, lengthChip];
  if (step <= 4) return [tilesChip, lengthChip, { label: { en: "Cafes in your cell", bn: "আপনার সেলে ক্যাফে" }, value: `${s.inOwn.length}`, icon: "server" }];
  const searched: Chip = { label: { en: "Cells searched", bn: "খোঁজা সেল" }, value: `${s.cells.length}`, icon: "server" };
  const foundChip: Chip = { label: { en: `Nearest cafe ${NEAREST_ID} found`, bn: `কাছের ক্যাফে ${NEAREST_ID} পাওয়া` }, value: s.found ? "✓" : "✗" };
  if (step <= 6) return [tilesChip, searched, { label: { en: "Cafes checked", bn: "যাচাই করা ক্যাফে" }, value: `${s.checked.length}`, icon: "download" }, foundChip];
  return [tilesChip, searched, foundChip, { label: { en: "Precision range", bn: "প্রিসিশনের সীমা" }, value: `${GEOHASH_MIN} to ${GEOHASH_MAX}`, icon: "ttl" }];
}
