import type { Chip } from "./chips.ts";
import { DEFAULT_DROP, SAMPLE, SAMPLE_RATE, SESSIONS, SPANS_PER_TRACE, THRESHOLD, alerts, fmt, qualityAt, score, tracesAt } from "./ai-observability-loop.ts";

/** The live numbers of each step. `live` is the slider: quality after the drop, in percent. */
export function aiObservabilityLoopChips(step: number, live: unknown): readonly Chip[] {
  const percent = typeof live === "number" && Number.isFinite(live) ? live : DEFAULT_DROP;
  const s = score(qualityAt(step, percent));
  const traces: Chip = { label: { en: "Traces", bn: "ট্রেস" }, value: `${tracesAt(step)}`, icon: "hops" };
  if (step === 0) return [traces];
  if (step === 1) return [traces, { label: { en: "Spans", bn: "স্প্যান" }, value: `${SPANS_PER_TRACE}`, icon: "server" }];
  if (step === 2) return [traces, { label: { en: "Sessions", bn: "সেশন" }, value: `${SESSIONS}`, icon: "server" }];
  if (step === 3) return [traces, { label: { en: "Sample", bn: "স্যাম্পল" }, value: `${SAMPLE} (${Math.round(SAMPLE_RATE * 100)}%)`, icon: "download" }];
  if (step === 4) return [{ label: { en: "Sample", bn: "স্যাম্পল" }, value: `${SAMPLE}`, icon: "download" }, { label: { en: "Score", bn: "স্কোর" }, value: fmt(s), icon: "globe" }];
  return [
    { label: { en: "Sample", bn: "স্যাম্পল" }, value: `${SAMPLE}`, icon: "download" },
    { label: { en: "Score", bn: "স্কোর" }, value: fmt(s), icon: "globe" },
    { label: { en: "Alert", bn: "অ্যালার্ট" }, value: `${fmt(s)} ${alerts(s) ? "<" : "≥"} ${fmt(THRESHOLD)}`, icon: "clock" },
  ];
}
