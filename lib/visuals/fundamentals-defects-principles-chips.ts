import type { Chip } from "./chips.ts";
import { fixCost, foundFor, laterHit, STAGE_COUNT } from "./fundamentals-defects-principles.ts";

/** The live numbers. `live` is the slider: the stage (0 to 4) where the defect is found. */
export function fundamentalsDefectsPrinciplesChips(step: number, live: unknown): readonly Chip[] {
  const found = foundFor(step, live);
  const chips: Chip[] = [
    { label: { en: "Found at stage", bn: "ধাপ যেখানে ধরা পড়ল" }, value: `${found + 1} / ${STAGE_COUNT}`, icon: "hops" },
    { label: { en: "Fix cost (example)", bn: "ঠিক করার খরচ (নমুনা)" }, value: `×${fixCost(found)}`, icon: "clock" },
  ];
  if (step >= 2) chips.push({ label: { en: "Later products hit", bn: "পরের প্রোডাক্ট ক্ষতিগ্রস্ত" }, value: `${laterHit(found)}`, icon: "download" });
  return chips;
}
