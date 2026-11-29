import type { Chip } from "./chips.ts";
import { P, TARGET, passAllK, passAtK, pct, trialsAt } from "./ai-model-evaluation.ts";

/** The live numbers of each step. `live` is k, the number of trials (1 to 8); the stage starts at 3. */
export function aiModelEvaluationChips(step: number, live: unknown): readonly Chip[] {
  const n = trialsAt(step, live);
  if (n === 0) {
    return [
      { label: { en: "Target", bn: "লক্ষ্য" }, value: pct(TARGET), icon: "globe" },
      { label: { en: "Pass rate p", bn: "পাসের হার p" }, value: pct(P), icon: "hops" },
    ];
  }
  return [
    { label: { en: "Trials", bn: "ট্রায়াল" }, value: `${n}`, icon: "hops" },
    { label: { en: "pass@k · at least 1", bn: "pass@k · অন্তত 1" }, value: pct(passAtK(n)), icon: "globe" },
    { label: { en: "pass^k · all", bn: "pass^k · সব" }, value: pct(passAllK(n)), icon: "server" },
  ];
}
