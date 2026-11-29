import type { Chip } from "./chips.ts";
import { DEFAULT_THRESHOLD, THRESHOLD_MAX_TENTHS, THRESHOLD_MIN_TENTHS, judgeCalls, scoreAt, verdictAt } from "./deepeval-judge-calls.ts";

/** The live numbers of each step. `live` is the threshold slider (0.1 to 0.9); it starts at the default 0.5. */
export function deepevalJudgeCallsChips(step: number, live: unknown): readonly Chip[] {
  const raw = typeof live === "number" && Number.isFinite(live) ? live : DEFAULT_THRESHOLD;
  const threshold = Math.max(THRESHOLD_MIN_TENTHS, Math.min(THRESHOLD_MAX_TENTHS, Math.round(raw * 10))) / 10;
  const chips: Chip[] = [
    { label: { en: "Score", bn: "স্কোর" }, value: step >= 2 ? `${scoreAt(step)}` : "–", icon: "download" },
    { label: { en: "Threshold", bn: "থ্রেশহোল্ড" }, value: `${threshold}`, icon: "ttl" },
  ];
  if (step >= 3) chips.push({ label: { en: "Result", bn: "ফল" }, value: verdictAt(step, threshold) ? "✓" : "✗", icon: "globe" });
  if (step === 5 || step === 6) chips.push({ label: { en: "Judge calls", bn: "জাজ কল" }, value: `${judgeCalls(step)}`, icon: "server" });
  return chips;
}
