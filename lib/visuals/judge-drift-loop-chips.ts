import type { Chip } from "./chips.ts";
import { RUNS, CASES, FIXES_TOTAL, callsSoFar, casesRight, fixesApplied, passesSoFar, runsShown } from "./judge-drift-loop.ts";

/** The live numbers of each step. `live` is the control (true = binary rubric + pinned judge); the stage starts vague. */
export function judgeDriftLoopChips(step: number, live: unknown): readonly Chip[] {
  const pinned = typeof live === "boolean" ? live : false;
  const runs = runsShown(step);
  const chips: Chip[] = [
    { label: { en: "Pass rate", bn: "পাস হার" }, value: runs === 0 ? `— / ${RUNS}` : `${passesSoFar(step, pinned)} / ${runs}`, icon: "hops" },
    { label: { en: "Fixes applied", bn: "প্রয়োগ করা সমাধান" }, value: `${fixesApplied(pinned)} / ${FIXES_TOTAL}`, icon: "ttl" },
    { label: { en: "Model calls", bn: "মডেল কল" }, value: `× ${callsSoFar(step)}`, icon: "server" },
  ];
  if (step >= 6) chips.push({ label: { en: "Judge accuracy", bn: "জাজের নির্ভুলতা" }, value: `${casesRight(pinned)} / ${CASES}`, icon: "globe" });
  return chips;
}
