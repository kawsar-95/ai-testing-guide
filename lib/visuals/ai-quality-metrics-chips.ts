import type { Chip } from "./chips.ts";
import { REQUESTS, average, costUsd, hallucinationRate, p95, secs, slowShare } from "./ai-quality-metrics.ts";

/** The live numbers of each step. `live` is the count of slow requests (0 to 4); the stage starts at 1. */
export function aiQualityMetricsChips(step: number, live: unknown): readonly Chip[] {
  const slow = typeof live === "number" && Number.isFinite(live) ? live : 1;
  const casesChip: Chip = { label: { en: "Test cases", bn: "টেস্ট কেস" }, value: `${REQUESTS}`, icon: "download" };
  if (step === 0) return [casesChip];
  if (step <= 2) return [casesChip, { label: { en: "Hallucination rate", bn: "হ্যালুসিনেশন রেট" }, value: `${hallucinationRate()}`, icon: "globe" }];
  const slowChip: Chip = { label: { en: "Slow requests", bn: "ধীর অনুরোধ" }, value: slowShare(slow), icon: "hops" };
  const avgChip: Chip = { label: { en: "Average", bn: "গড়" }, value: secs(average(slow)), icon: "clock" };
  const p95Chip: Chip = { label: { en: "P95", bn: "P95" }, value: secs(p95(slow)), icon: "ttl" };
  const costChip: Chip = { label: { en: "Cost", bn: "খরচ" }, value: `$${costUsd()}`, icon: "download" };
  if (step === 3) return [slowChip];
  if (step === 4) return [avgChip, slowChip];
  if (step === 6) return [avgChip, p95Chip, costChip];
  return [avgChip, p95Chip, slowChip];
}
