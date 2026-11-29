import type { Chip } from "./chips.ts";
import { TOTAL, clampAnswers, gapCount, gateKnown, gateReady, metCount } from "./requirements-readiness.ts";

/** The live numbers of each step. `live` is the slider: answers from the product owner (0 to 4). */
export function requirementsReadinessChips(step: number, live: unknown): readonly Chip[] {
  const answered = clampAnswers(typeof live === "number" ? live : 0);
  const chips: Chip[] = [
    { label: { en: "Points met", bn: "ঠিক পয়েন্ট" }, value: `${metCount(step, answered)} / ${TOTAL}`, icon: "hops" },
    { label: { en: "Open gaps", bn: "খোলা ফাঁক" }, value: `${gapCount(step, answered)}`, icon: "download" },
  ];
  if (gateKnown(step)) {
    chips.push({ label: { en: "Gate", bn: "গেট" }, value: gateReady(step, answered) ? "READY" : "BLOCKED", icon: "server" });
  }
  return chips;
}
