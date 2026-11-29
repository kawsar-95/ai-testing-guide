import type { Chip } from "./chips.ts";
import { clampSubagents, DEFAULT_SUBAGENTS, leadK, totalSoFarK } from "./subagents.ts";

/** The live numbers of each step. `live` is the slider: the number of subagents (1 to 5). Token sizes are example numbers. */
export function subagentsChips(step: number, live: unknown): readonly Chip[] {
  const n = clampSubagents(typeof live === "number" ? live : DEFAULT_SUBAGENTS);
  const chips: Chip[] = [
    { label: { en: "Lead context", bn: "লিডের কনটেক্সট" }, value: `${leadK(step, n)}k`, icon: "server" },
    { label: { en: "Subagents", bn: "সাবএজেন্ট" }, value: `${step >= 1 ? n : 0} / 5`, icon: "hops" },
  ];
  if (step >= 2) chips.push({ label: { en: "Total tokens", bn: "মোট টোকেন" }, value: `${totalSoFarK(step, n)}k`, icon: "download" });
  return chips;
}
