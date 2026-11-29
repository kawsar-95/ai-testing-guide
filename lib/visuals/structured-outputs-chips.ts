import type { Chip } from "./chips.ts";
import { failedAt, GATE_COUNT, guaranteed, passedSoFar, type Mode } from "./structured-outputs.ts";

/** The live numbers of each step. `live` is the mode: "json" (JSON mode) or "schema"; the stage starts in JSON mode. */
export function structuredOutputsChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "schema" ? "schema" : "json";
  const failed = failedAt(step, mode);
  return [
    { label: { en: "Gates passed", bn: "পার হওয়া গেট" }, value: `${passedSoFar(step, mode)} / ${GATE_COUNT}`, icon: "hops" },
    { label: { en: "Fails at layer", bn: "ব্যর্থ স্তর" }, value: failed === null ? "–" : `${failed + 1}` },
    { label: { en: "Service ensures", bn: "সার্ভিস নিশ্চিত করে" }, value: `${guaranteed(mode)} / ${GATE_COUNT}`, icon: "server" },
  ];
}
