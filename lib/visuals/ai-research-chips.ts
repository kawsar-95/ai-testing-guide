import type { Chip } from "./chips.ts";
import { KEY_FACTS, answered, citedCount, clampMaxUses, factsCovered, pagesAt, poisonedSeen, searchesAt } from "./ai-research.ts";

/** The live numbers of each step. `live` is the max_uses slider (a number); the stage starts at the default. */
export function aiResearchChips(step: number, live: unknown): readonly Chip[] {
  const max = clampMaxUses(live);
  const chips: Chip[] = [
    { label: { en: "Searches", bn: "সার্চ" }, value: `${searchesAt(step, max)} / ${max}`, icon: "globe" },
    answered(step)
      ? { label: { en: "Sources cited", bn: "উদ্ধৃত সোর্স" }, value: `${citedCount(max)}`, icon: "download" }
      : { label: { en: "Pages found", bn: "পাওয়া পেজ" }, value: `${pagesAt(step, max)}`, icon: "download" },
  ];
  if (answered(step)) chips.push({ label: { en: "Key facts", bn: "মূল তথ্য" }, value: `${factsCovered(max)} / ${KEY_FACTS}`, icon: "server" });
  if (step >= 7) chips.push({ label: { en: "Poisoned pages", bn: "বিষাক্ত পেজ" }, value: poisonedSeen(max) ? "1" : "0", icon: "hops" });
  return chips;
}
