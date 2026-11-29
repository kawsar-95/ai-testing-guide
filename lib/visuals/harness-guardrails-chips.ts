import type { Chip } from "./chips.ts";
import { CHECKS_TOTAL, checksPassed, DEFAULT_PARALLEL, pendingApprovals, TRIP_STEP, toolRuns, tokensBeforeHalt } from "./harness-guardrails.ts";

/** The live numbers of each step. `live` is the run_in_parallel switch (true = parallel, the SDK default). */
export function harnessGuardrailsChips(step: number, live: unknown): readonly Chip[] {
  const parallel = typeof live === "boolean" ? live : DEFAULT_PARALLEL;
  const checks: Chip = { label: { en: "Checks passed", bn: "পাস করা চেক" }, value: `${checksPassed(step)} / ${CHECKS_TOTAL}`, icon: "hops" };
  const tools: Chip = { label: { en: "Tool calls run", bn: "চলা টুল কল" }, value: `${toolRuns(step)}`, icon: "server" };
  if (step === 1) {
    return [{ label: { en: "Tokens if tripped", bn: "ট্রিপ হলে টোকেন" }, value: `${tokensBeforeHalt(parallel)}`, icon: "download" }, checks];
  }
  if (step === TRIP_STEP) {
    return [{ label: { en: "Tokens before halt", bn: "থামার আগে টোকেন" }, value: `${tokensBeforeHalt(parallel)}`, icon: "download" }, checks];
  }
  if (step >= 5) {
    return [checks, tools, { label: { en: "Pending approvals", bn: "অপেক্ষমান অনুমোদন" }, value: `${pendingApprovals(step)}`, icon: "clock" }];
  }
  return [checks, tools];
}
