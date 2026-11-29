import type { Chip } from "./chips.ts";
import { GISKARD_PROBES, LAYER_COUNT, RAGAS_CASES, activeSuites, coveredCount, parseFlipped, uncoveredCount } from "./capstone-test-suite-layers.ts";

/** The live numbers of each step. `live` is the list of suites the reader flipped (the stage starts with none). */
export function capstoneTestSuiteLayersChips(step: number, live: unknown): readonly Chip[] {
  const flipped = parseFlipped(live);
  const on = activeSuites(step, flipped);
  const chips: Chip[] = [
    { label: { en: "Layers covered", bn: "কভার হওয়া লেয়ার" }, value: `${coveredCount(step, flipped)} / ${LAYER_COUNT}`, icon: "server" },
    { label: { en: "Uncovered", bn: "কভার হয়নি" }, value: `${uncoveredCount(step, flipped)}`, icon: "hops" },
  ];
  if (on.includes("ragas")) chips.push({ label: { en: "Ragas cases", bn: "Ragas কেস" }, value: `${RAGAS_CASES}+`, icon: "server" });
  if (on.includes("giskard")) chips.push({ label: { en: "Giskard probes", bn: "Giskard প্রোব" }, value: `${GISKARD_PROBES}+`, icon: "globe" });
  return chips;
}
