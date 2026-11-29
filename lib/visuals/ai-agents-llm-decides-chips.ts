import type { Chip } from "./chips.ts";
import { RUNS_STEP, RATE_STEP, TOTAL_RUNS, clampRuns, passes, stopReasonAt, toolChoiceAt } from "./ai-agents-llm-decides.ts";

/** The live numbers of each step. `live` is the number of runs on the slider (1 to 50); it starts at 50. */
export function aiAgentsLlmDecidesChips(step: number, live: unknown): readonly Chip[] {
  const runs = clampRuns(live);
  const chips: Chip[] = [
    { label: { en: "stop_reason", bn: "stop_reason (কারণ)" }, value: stopReasonAt(step) ?? "—", icon: "server" },
    { label: { en: "tool_choice", bn: "tool_choice (বাছাই)" }, value: toolChoiceAt(step), icon: "hops" },
  ];
  if (step === RUNS_STEP || step === RATE_STEP) {
    chips.push({ label: { en: "Runs", bn: "run-এর সংখ্যা" }, value: `${runs} / ${TOTAL_RUNS}`, icon: "clock" });
  }
  if (step === RATE_STEP) {
    chips.push({ label: { en: "Pass rate", bn: "পাস রেট" }, value: `${passes(runs)} / ${runs}`, icon: "globe" });
  }
  return chips;
}
