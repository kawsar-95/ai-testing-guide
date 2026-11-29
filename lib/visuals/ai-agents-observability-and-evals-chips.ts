import type { Chip } from "./chips.ts";
import { RUNS, SPANS, TASKS, TRACE_SECONDS, TRIALS, WRONG_GRADES, kFrom, passAll, passAt, pct, slowSeconds, slowShare, spansShown } from "./ai-agents-observability-and-evals.ts";

/** The live numbers of each step. `live` is k, the number of trials, from the slider (the stage starts at 5). */
export function aiAgentsObservabilityAndEvalsChips(step: number, live: unknown): readonly Chip[] {
  const k = kFrom(live);
  if (step <= 0) return [{ label: { en: "Spans", bn: "স্প্যান" }, value: `${spansShown(step)}`, icon: "hops" }];
  if (step === 1) {
    return [
      { label: { en: "Spans", bn: "স্প্যান" }, value: `${SPANS.length}`, icon: "hops" },
      { label: { en: "Trace time", bn: "ট্রেসের সময়" }, value: `${TRACE_SECONDS} s`, icon: "clock" },
    ];
  }
  if (step === 2) {
    return [
      { label: { en: "Trace time", bn: "ট্রেসের সময়" }, value: `${TRACE_SECONDS} s`, icon: "clock" },
      { label: { en: "lookup_order", bn: "lookup_order" }, value: `${slowSeconds()} s`, icon: "clock" },
      { label: { en: "Share", bn: "ভাগ" }, value: `${slowShare()}%`, icon: "clock" },
    ];
  }
  if (step === 3) return [{ label: { en: "Tasks", bn: "টাস্ক" }, value: `${TASKS}`, icon: "hops" }];
  if (step === 4) {
    return [
      { label: { en: "Tasks × trials", bn: "টাস্ক × ট্রায়াল" }, value: `${TASKS} × ${TRIALS}`, icon: "hops" },
      { label: { en: "Runs", bn: "রান" }, value: `${RUNS}`, icon: "hops" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: `pass@${k}`, bn: `pass@${k}` }, value: pct(passAt(k)), icon: "clock" },
    { label: { en: `pass^${k}`, bn: `pass^${k}` }, value: pct(passAll(k)), icon: "clock" },
  ];
  if (step >= 6) chips.push({ label: { en: "Wrong grades", bn: "ভুল গ্রেড" }, value: `${WRONG_GRADES} / ${TASKS}`, icon: "globe" });
  return chips;
}
