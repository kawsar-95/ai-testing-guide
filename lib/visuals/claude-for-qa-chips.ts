import type { Chip } from "./chips.ts";
import { billedSoFar, contextSent, k, totalTurns, turnsDone, type Mode } from "./claude-for-qa.ts";

/** The live numbers of each step. `live` is the permission mode ("plan", "default" or "auto"); the stage starts in default. */
export function claudeForQaChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "plan" || live === "auto" || live === "default" ? live : "default";
  return [
    { label: { en: "Turns", bn: "টার্ন" }, value: `${turnsDone(step, mode)} / ${totalTurns(mode)}`, icon: "hops" },
    { label: { en: "Context sent", bn: "পাঠানো context" }, value: k(contextSent(step, mode)), icon: "download" },
    { label: { en: "Billed so far", bn: "এ পর্যন্ত বিল" }, value: k(billedSoFar(step, mode)), icon: "clock" },
  ];
}
