import type { Chip } from "./chips.ts";
import { TASKS, bars, barsVisible, clampP, trialsSoFar } from "./evals.ts";

/** The live numbers of each step. `live` is the pass rate per try (50 to 100 %); it starts at 90. */
export function evalsChips(step: number, live: unknown): readonly Chip[] {
  const p = clampP(live);
  const chips: Chip[] = [
    { label: { en: "Tasks", bn: "টাস্ক" }, value: `${TASKS}`, icon: "server" },
    { label: { en: "Trials", bn: "ট্রায়াল" }, value: `${trialsSoFar(step)}`, icon: "download" },
  ];
  if (barsVisible(step)) {
    const b = bars(p);
    chips.push({ label: { en: "pass@1", bn: "pass@1 হার" }, value: `${b.atOne} %`, icon: "hops" });
    chips.push({ label: { en: "pass^5", bn: "pass^5 হার" }, value: `${b.allFive} %`, icon: "ttl" });
  }
  return chips;
}
