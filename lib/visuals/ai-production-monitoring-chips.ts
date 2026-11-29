import type { Chip } from "./chips.ts";
import { ERROR_RATE_PCT, LATENCY_P95_S, alertFires, dailyCostUsd, evalCasesAdded, greenSignals, redAiSignals, thumbsDownMult, tokenDeltaPct, AI_SIGNAL_COUNT, GOLDEN_SIGNALS } from "./ai-production-monitoring.ts";

/** The live numbers. `live` is the view ("service" or "ai"); the stage starts on the service view. */
export function aiProductionMonitoringChips(step: number, live: unknown): readonly Chip[] {
  const view = live === "ai" ? "ai" : "service";
  if (view === "service") {
    const chips: Chip[] = [
      { label: { en: "Latency p95", bn: "লেটেন্সি p95" }, value: `${LATENCY_P95_S} s`, icon: "clock" },
      { label: { en: "Error rate", bn: "এরর রেট" }, value: `${ERROR_RATE_PCT} %`, icon: "server" },
      { label: { en: "Green signals", bn: "সবুজ সিগন্যাল" }, value: `${greenSignals()} / ${GOLDEN_SIGNALS.length}`, icon: "globe" },
    ];
    if (step >= 6) chips.push({ label: { en: "Alert fires", bn: "অ্যালার্ট আসে" }, value: alertFires("service") ? "1" : "0", icon: "hops" });
    return chips;
  }
  const chips: Chip[] = [
    { label: { en: "Output tokens", bn: "আউটপুট টোকেন" }, value: `+${tokenDeltaPct(step)} %`, icon: "download" },
    { label: { en: "Thumbs-down", bn: "থাম্বস-ডাউন" }, value: `${thumbsDownMult(step)}x`, icon: "hops" },
    { label: { en: "Red AI signals", bn: "লাল AI সিগন্যাল" }, value: `${redAiSignals(step)} / ${AI_SIGNAL_COUNT}`, icon: "globe" },
    { label: { en: "Cost a day (example)", bn: "দৈনিক খরচ (উদাহরণ)" }, value: `$${dailyCostUsd(step)}`, icon: "ttl" },
  ];
  if (step >= 5) chips[2] = { label: { en: "Eval cases added", bn: "যোগ হওয়া eval কেস" }, value: `+${evalCasesAdded(step)}`, icon: "globe" };
  if (step >= 6) chips[2] = { label: { en: "Alert fires", bn: "অ্যালার্ট আসে" }, value: alertFires("ai") ? "1" : "0", icon: "globe" };
  return chips;
}
