import type { Chip } from "./chips.ts";
import { TOTAL_PARTS, examplesCount, formatMatch, partsCount, passRate, sceneAt } from "./prompt-four-parts.ts";

/** The live numbers of each step. `live` is the language of the stage ("en" or "bn"); it starts as "en". */
export function promptFourPartsChips(step: number, live: unknown): readonly Chip[] {
  const language = live === "bn" ? "bn" : "en";
  const bad = sceneAt(step).badExample;
  return [
    { label: { en: "Parts present", bn: "অংশ আছে" }, value: `${partsCount(step)} / ${TOTAL_PARTS}`, icon: "hops" },
    { label: { en: "Format match", bn: "ফরম্যাট মিল" }, value: formatMatch(step) ? "✓" : "✗" },
    { label: { en: "Examples", bn: "উদাহরণ" }, value: bad ? `${examplesCount(step)} ✗` : `${examplesCount(step)}` },
    { label: { en: "Pass rate (example)", bn: "পাস রেট (নমুনা)" }, value: `${passRate(step, language)}%`, icon: "globe" },
  ];
}
