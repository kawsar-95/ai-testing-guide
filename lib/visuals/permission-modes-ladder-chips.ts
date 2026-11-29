import type { Chip } from "./chips.ts";
import { CALL_COUNT, counts, denyActive, modeForStep } from "./permission-modes-ladder.ts";

/** Live numbers. `live` is the deny-rule switch (true = rule on); steps 6 and 7 always have the rule. */
export function permissionModesLadderChips(step: number, live: unknown): readonly Chip[] {
  const n = counts(modeForStep(step), denyActive(step, live));
  return [
    { label: { en: "Asks you", bn: "জিজ্ঞেস করে" }, value: `${n.ask} / ${CALL_COUNT}` },
    { label: { en: "Runs", bn: "চলে" }, value: `${n.run} / ${CALL_COUNT}` },
    { label: { en: "Denied", bn: "বাতিল" }, value: `${n.deny} / ${CALL_COUNT}` },
  ];
}
