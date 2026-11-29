import type { Chip } from "./chips.ts";
import { COST_LIMIT, COST_PER_CASE, EXIT_FAIL, blockingTotal, clampThreshold, gateExit, money, passRatePct, passedCount } from "./cicd-gate-threshold.ts";

/** The live numbers of each step. `live` is the threshold in percent (70 to 100); the stage starts at 100. */
export function cicdGateThresholdChips(step: number, live: unknown): readonly Chip[] {
  const threshold = clampThreshold(live);
  const chips: Chip[] = [{ label: { en: "Cases in gate", bn: "গেটে কেস" }, value: `${blockingTotal(step)}`, icon: "server" }];
  if (step < 2) {
    chips.push({ label: { en: "Cost limit", bn: "খরচের সীমা" }, value: money(COST_LIMIT), icon: "download" });
    return chips;
  }
  chips.push({ label: { en: "Pass rate", bn: "পাস হার" }, value: `${passedCount(step)} / ${blockingTotal(step)} · ${passRatePct(step)}%`, icon: "clock" });
  if (step === 3) chips.push({ label: { en: "Cost per case", bn: "প্রতি কেসে খরচ" }, value: `${money(COST_PER_CASE)} / ${money(COST_LIMIT)}`, icon: "download" });
  if (step >= 4) {
    chips.push({ label: { en: "Threshold", bn: "থ্রেশহোল্ড (threshold)" }, value: `${threshold}%`, icon: "ttl" });
    const code = gateExit(step, threshold);
    chips.push({ label: { en: "Gate", bn: "গেট" }, value: code === EXIT_FAIL ? `exit ${code} ✗` : `exit ${code} ✓`, icon: "hops" });
  }
  return chips;
}
