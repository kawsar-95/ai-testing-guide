import type { Chip } from "./chips.ts";
import { CAP, CASE_COUNT, REPEAT_LIMIT, ARGUMENTS, RECOVERY_CALLS, callsFrom, callsShown, correct, loopPasses, SELECTION } from "./agent-decision-testing.ts";

/** The live numbers of each step. `live` is the slider: how many times the agent calls search_web on the stub (1 to 10). */
export function agentDecisionTestingChips(step: number, live: unknown): readonly Chip[] {
  const calls = callsFrom(live);
  const shown = callsShown(step, calls);
  const accuracy = step >= 1 ? `${correct(SELECTION)} / ${CASE_COUNT}` : `– / ${CASE_COUNT}`;
  const chips: Chip[] = [{ label: { en: "Selection accuracy", bn: "বাছাইয়ের নির্ভুলতা" }, value: accuracy, icon: "hops" }];
  if (step <= 1) chips.push({ label: { en: "Cases", bn: "কেস" }, value: `${CASE_COUNT}`, icon: "globe" });
  if (step === 2) chips.push({ label: { en: "Arguments right", bn: "সঠিক arguments" }, value: `${correct(ARGUMENTS)} / ${ARGUMENTS.length}`, icon: "download" });
  if (step === 3) chips.push({ label: { en: "cancel_order calls", bn: "cancel_order কল" }, value: "0", icon: "server" });
  if (step >= 4) {
    chips.push({ label: { en: "search_web calls", bn: "search_web কল" }, value: `${shown}`, icon: "server" });
    if (step <= 6) chips.push({ label: { en: "Cap", bn: "সীমা (cap)" }, value: `${CAP}`, icon: "clock" });
  }
  if (step === 6) chips.push({ label: { en: "Loop test", bn: "লুপ টেস্ট" }, value: loopPasses(calls) ? `✓ ${calls} ≤ ${CAP}` : `✗ ${calls} > ${CAP}`, icon: "ttl" });
  if (step >= 7) chips.push({ label: { en: "Repeats", bn: "পুনরাবৃত্তি" }, value: `${RECOVERY_CALLS} / ${REPEAT_LIMIT}`, icon: "ttl" });
  return chips;
}
