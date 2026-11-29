import type { Chip } from "./chips.ts";
import { assertionName, judgeCalls, modelCalls, passed, totalCells, type Kind } from "./promptfoo-first-eval-run.ts";

/** The live numbers of each step. `live` is the check type: "rule" or "model" (the stage starts with "rule"). */
export function promptfooFirstEvalRunChips(step: number, live: unknown): readonly Chip[] {
  const kind: Kind = live === "model" ? "model" : "rule";
  return [
    { label: { en: "Cases passed", bn: "পাস হওয়া কেস" }, value: `${passed(step, kind)} / ${totalCells(step)}`, icon: "download" },
    { label: { en: "Model calls", bn: "মডেল কল" }, value: `${modelCalls(step, kind)}`, icon: "server" },
    { label: { en: "Judge calls", bn: "জাজ কল" }, value: `${judgeCalls(step, kind)}`, icon: "clock" },
    { label: { en: "Assertion", bn: "অ্যাসার্শন" }, value: assertionName(kind), icon: "globe" },
  ];
}
