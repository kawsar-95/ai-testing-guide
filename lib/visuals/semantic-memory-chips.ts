import type { Chip } from "./chips.ts";
import { ANSWER_STEP, conflictCount, factCount, possibleAnswers } from "./semantic-memory.ts";

/** The live numbers of each step. `live` is the switch (true = update the old fact); the stage starts on update. */
export function semanticMemoryChips(step: number, live: unknown): readonly Chip[] {
  const update = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Facts stored", bn: "জমানো fact" }, value: `${factCount(step, update)}`, icon: "download" },
    { label: { en: "Conflicts", bn: "বিরোধ" }, value: `${conflictCount(step, update)}`, icon: "hops" },
  ];
  if (step >= ANSWER_STEP) chips.push({ label: { en: "Possible answers", bn: "সম্ভাব্য উত্তর" }, value: `${possibleAnswers(step, update).length}`, icon: "globe" });
  return chips;
}
