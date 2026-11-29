import type { Chip } from "./chips.ts";
import { NORMAL_P95_MS, SLOW_P95_MS, SMS_PAGE_MS, clampSms, fmtMs, sharePercent, signalsSeen, totalMs } from "./architecture-observability.ts";

/** The live numbers of each step. `live` is the SMS call time in ms (the slider); the default is the page's 2.5 s. */
export function architectureObservabilityChips(step: number, live: unknown): readonly Chip[] {
  const sms = typeof live === "number" && Number.isFinite(live) ? clampSms(live) : SMS_PAGE_MS;
  const p95 = step >= 1 ? `${fmtMs(NORMAL_P95_MS)} → ${fmtMs(SLOW_P95_MS)}` : fmtMs(NORMAL_P95_MS);
  const chips: Chip[] = [
    { label: { en: "Login p95", bn: "লগইন p95" }, value: p95, icon: "clock" },
    { label: { en: "Signals used", bn: "সিগন্যাল" }, value: `${signalsSeen(step)} / 3`, icon: "hops" },
  ];
  if (step >= 4) {
    chips.push({ label: { en: "Trace total", bn: "ট্রেস মোট" }, value: fmtMs(totalMs(sms)), icon: "ttl" });
    chips.push({ label: { en: "SMS share", bn: "SMS ভাগ" }, value: `${sharePercent(sms)}%`, icon: "server" });
  }
  return chips;
}
