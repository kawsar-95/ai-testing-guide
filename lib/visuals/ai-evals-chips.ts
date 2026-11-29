import type { Chip } from "./chips.ts";
import { CASES, THRESHOLD_DEFAULT, clampThreshold, gateAt, passesAt, rateAt, rerunRates, rerunsPassing } from "./ai-evals.ts";

/** The live numbers of each step. `live` is the gate threshold in percent (80 to 100); it starts at 90. */
export function aiEvalsChips(step: number, live: unknown): readonly Chip[] {
  const threshold = typeof live === "number" ? clampThreshold(live) : THRESHOLD_DEFAULT;
  const rate = rateAt(step);
  const gate = gateAt(step, threshold);
  const runs = rerunRates();
  const spread = `${Math.min(...runs)}–${Math.max(...runs)}%`;
  const chips: Chip[] = [
    { label: { en: "Passes", bn: "পাস" }, value: step < 2 ? `– / ${CASES}` : `${passesAt(step)} / ${CASES}`, icon: "download" },
    { label: { en: "Pass rate", bn: "পাস রেট" }, value: step === 6 ? spread : rate === null ? "–" : `${rate}%`, icon: "server" },
    { label: { en: "Threshold", bn: "সীমা" }, value: `${threshold}%`, icon: "ttl" },
  ];
  if (step === 6) chips.push({ label: { en: "Reruns pass", bn: "রিরান পাস" }, value: `${rerunsPassing(threshold)} / ${runs.length}`, icon: "globe" });
  else if (gate !== null && rate !== null) chips.push({ label: { en: "Gate", bn: "গেট" }, value: gate ? `✓ ${rate} ≥ ${threshold}` : `✗ ${rate} < ${threshold}`, icon: "globe" });
  return chips;
}
