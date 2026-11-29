import type { Chip } from "./chips.ts";
import {
  allCombinations,
  browsersFromLive,
  pairCount,
  pairCoveragePct,
  pairwiseSize,
  showsFull,
  showsSet,
  totalValues,
  valuesFor,
  PARAM_IDS,
} from "./foundations-test-design.ts";

/** The live numbers of each step. `live` is the number of browsers (slider, 2 to 6); the stage starts at 3. */
export function foundationsTestDesignChips(step: number, live: unknown): readonly Chip[] {
  const values = valuesFor(browsersFromLive(live));
  if (!showsFull(step)) {
    return [
      { label: { en: "Parameters", bn: "প্যারামিটার" }, value: `${PARAM_IDS.length}`, icon: "server" },
      { label: { en: "Values", bn: "ভ্যালু" }, value: `${totalValues(values)}`, icon: "globe" },
    ];
  }
  const chips: Chip[] = [{ label: { en: "All combinations", bn: "সব কম্বিনেশন" }, value: `${allCombinations(values)}`, icon: "globe" }];
  if (step === 1) chips.push({ label: { en: "Values", bn: "ভ্যালু" }, value: `${totalValues(values)}`, icon: "server" });
  if (step >= 2 && !showsSet(step)) chips.push({ label: { en: "Pairs to cover", bn: "কভার করার জোড়া" }, value: `${pairCount(values)}`, icon: "hops" });
  if (showsSet(step)) {
    chips.push({ label: { en: "Pairwise set", bn: "pairwise সেট" }, value: `${pairwiseSize(values)}`, icon: "server" });
    chips.push({ label: { en: "Pair coverage", bn: "জোড়া কভারেজ" }, value: `${pairCoveragePct(values)}%`, icon: "hops" });
  }
  return chips;
}
