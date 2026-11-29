import type { Chip } from "./chips.ts";
import { CASES, THRESHOLD_PCT, TOLERANCE, clampPasses, DEFAULT_PASSES, needed, passRate, runPasses, runsPassing, toleranceAt } from "./ci-cd-for-ai.ts";

/** The live numbers of each step. `live` is the slider: the passes of a run out of 30. */
export function ciCdForAiChips(step: number, live: unknown): readonly Chip[] {
  const passes = typeof live === "number" ? clampPasses(live) : DEFAULT_PASSES;
  const threshold: Chip = { label: { en: "Threshold", bn: "থ্রেশহোল্ড" }, value: `${THRESHOLD_PCT}%`, icon: "ttl" };
  if (step <= 2) return [{ label: { en: "Cases", bn: "কেস" }, value: `${CASES}`, icon: "server" }, threshold];
  if (step <= 5) {
    return [
      { label: { en: "Pass rate", bn: "পাস রেট" }, value: `${passRate(passes)}%`, icon: "hops" },
      { label: { en: "Passed", bn: "পাস" }, value: `${passes} / ${CASES}`, icon: "server" },
      threshold,
    ];
  }
  const tol = toleranceAt(step);
  const rates = runPasses(passes).map(passRate);
  const chips: Chip[] = [
    { label: { en: "Runs passing", bn: "পাস করা রান" }, value: `${runsPassing(passes, tol)} / ${rates.length}`, icon: "hops" },
    { label: { en: "Pass rate spread", bn: "পাস রেটের ফারাক" }, value: `${Math.min(...rates)} – ${Math.max(...rates)}%`, icon: "clock" },
  ];
  if (step >= 7) chips.push({ label: { en: "Tolerance", bn: "টলারেন্স" }, value: `± ${TOLERANCE}`, icon: "ttl" }, { label: { en: "Needs", bn: "লাগবে" }, value: `≥ ${needed(tol)} / ${CASES}`, icon: "download" });
  else chips.push(threshold);
  return chips;
}
