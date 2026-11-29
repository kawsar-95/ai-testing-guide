import type { Chip } from "./chips.ts";
import { PDS_COST_USD, REPOS_PER_PDS, clampLikers, likeRecords, likesCounted, reposHoldingTotal } from "./bluesky-post-to-screen.ts";

/** The live numbers of each step. `live` is the number of likers (0 to 20, an example; the stage starts at 3). */
export function blueskyPostToScreenChips(step: number, live: unknown): readonly Chip[] {
  const likers = clampLikers(live);
  if (step < 4) {
    return [
      { label: { en: "Repos on one PDS", bn: "এক PDS-এ রিপো" }, value: `${REPOS_PER_PDS / 1_000_000} million`, icon: "server" },
      { label: { en: "PDS cost", bn: "PDS খরচ" }, value: `≈ ${PDS_COST_USD} USD/month`, icon: "clock" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "Like records", bn: "লাইক রেকর্ড" }, value: `${likeRecords(step, likers)}`, icon: "download" },
    { label: { en: "Count on screen", bn: "স্ক্রিনে সংখ্যা" }, value: `${likesCounted(step, likers)}`, icon: "globe" },
  ];
  if (step >= 5) chips.push({ label: { en: "Repos storing total", bn: "মোট রাখা রিপো" }, value: `${reposHoldingTotal()}`, icon: "server" });
  return chips;
}
