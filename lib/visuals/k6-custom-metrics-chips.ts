import type { Chip } from "./chips.ts";
import { THRESHOLD_STEP, TOTAL, clampFailed, counterCount, failedThresholds, introduced, rateText, trendP95 } from "./k6-custom-metrics.ts";

/** The live numbers of each step. `live` is the slider: how many of the 100 requests failed (0 to 10). */
export function k6CustomMetricsChips(step: number, live: unknown): readonly Chip[] {
  const failed = clampFailed(live);
  const chips: Chip[] = [];
  if (step < THRESHOLD_STEP) chips.push({ label: { en: "Failed", bn: "ব্যর্থ" }, value: `${failed} / ${TOTAL}`, icon: "server" });
  if (step < 2) chips.push({ label: { en: "Requests", bn: "অনুরোধ" }, value: `${TOTAL}`, icon: "globe" });
  if (introduced(step, "counter")) chips.push({ label: { en: "Counter", bn: "কাউন্টার" }, value: `${counterCount(failed)}`, icon: "download" });
  if (introduced(step, "rate")) chips.push({ label: { en: "Rate", bn: "রেট" }, value: rateText(failed), icon: "hops" });
  if (introduced(step, "trend")) chips.push({ label: { en: "p(95)", bn: "p(95)" }, value: `${trendP95()} ms`, icon: "clock" });
  if (step >= THRESHOLD_STEP) chips.push({ label: { en: "Failed thresholds", bn: "ব্যর্থ threshold" }, value: `${failedThresholds(failed)} / 4`, icon: "ttl" });
  return chips;
}
