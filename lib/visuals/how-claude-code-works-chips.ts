import type { Chip } from "./chips.ts";
import { START_FAILING, failingAt, turnAt } from "./how-claude-code-works.ts";

/** The live numbers of each step. `live` is the switch: true = the first fix works (the stage starts so). */
export function howClaudeCodeWorksChips(step: number, live: unknown): readonly Chip[] {
  const works = typeof live === "boolean" ? live : true;
  return [
    { label: { en: "Loop turns", bn: "লুপের দফা" }, value: `${turnAt(step, works)}`, icon: "hops" },
    { label: { en: "Failing tests", bn: "ব্যর্থ টেস্ট" }, value: `${failingAt(step, works)} / ${START_FAILING}`, icon: "server" },
  ];
}
