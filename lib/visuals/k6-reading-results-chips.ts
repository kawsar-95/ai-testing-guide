import type { Chip } from "./chips.ts";
import { DEFAULT_SLOW, TOTAL, clampSlow, statsFor } from "./k6-reading-results.ts";

/** The live numbers of each step. `live` is the slider value: how many of 100 requests are slow. */
export function k6ReadingResultsChips(step: number, live: unknown): readonly Chip[] {
  const s = statsFor(typeof live === "number" ? clampSlow(live) : DEFAULT_SLOW);
  const chips: Chip[] = [{ label: { en: "Slow requests", bn: "ধীর অনুরোধ" }, value: `${s.slow} / ${TOTAL}`, icon: "server" }];
  if (step < 1) chips.push({ label: { en: "Median", bn: "মিডিয়ান" }, value: `${s.med} ms`, icon: "clock" });
  else chips.push({ label: { en: "Average", bn: "গড়" }, value: `${s.avg} ms`, icon: "clock" });
  if (step >= 3) chips.push({ label: { en: "p95", bn: "p95 (৯৫%)" }, value: `${s.p95} ms`, icon: "ttl" });
  if (step >= 4) chips.push({ label: { en: "p99", bn: "p99 (৯৯%)" }, value: `${s.p99} ms`, icon: "hops" });
  return chips;
}
