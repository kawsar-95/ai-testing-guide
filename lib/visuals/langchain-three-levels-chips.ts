import type { Chip } from "./chips.ts";
import { CHAIN_STEPS, FAST_SUITE_MODEL_CALLS, LEVELS, TRACE_RUNS, levelsFailing, parseBug, stepTestsFailing } from "./langchain-three-levels.ts";

/** The live numbers of each step. `live` is the bug place ("step", "wiring" or "app"); the stage starts with "step". */
export function langchainThreeLevelsChips(step: number, live: unknown): readonly Chip[] {
  const bug = parseBug(live);
  const chips: Chip[] = [];
  if (step === 0) chips.push({ label: { en: "Steps", bn: "ধাপ" }, value: `${CHAIN_STEPS.length}`, icon: "hops" });
  chips.push({ label: { en: "Levels failing", bn: "ব্যর্থ স্তর" }, value: `${levelsFailing(step, bug)} / ${LEVELS}`, icon: "globe" });
  if (step >= 1) chips.push({ label: { en: "Step tests failing", bn: "ব্যর্থ স্টেপ টেস্ট" }, value: `${stepTestsFailing(step, bug)} / ${CHAIN_STEPS.length}`, icon: "clock" });
  if (step >= 2) chips.push({ label: { en: "Model calls", bn: "মডেল কল" }, value: `${FAST_SUITE_MODEL_CALLS}`, icon: "server" });
  if (step >= 6) chips.push({ label: { en: "Trace runs", bn: "ট্রেস রান" }, value: `${TRACE_RUNS}`, icon: "download" });
  return chips;
}
