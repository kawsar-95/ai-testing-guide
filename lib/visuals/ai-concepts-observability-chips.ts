import type { Chip } from "./chips.ts";
import { SPAN_COUNT, errorsAt, msAt, secText, slowestChild, spansAt } from "./ai-concepts-observability.ts";

/** The live numbers of each step. `live` is the switch: true = the full trace is logged, false = only the final answer. */
export function aiConceptsObservabilityChips(step: number, live: unknown): readonly Chip[] {
  const full = typeof live === "boolean" ? live : true;
  if (!full) {
    return [
      { label: { en: "Spans read", bn: "পড়া যায় এমন span" }, value: `0 / ${SPAN_COUNT}`, icon: "hops" },
      { label: { en: "Time", bn: "সময়" }, value: "?", icon: "clock" },
      { label: { en: "Errors found", bn: "পাওয়া error" }, value: "?", icon: "server" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "Spans", bn: "স্প্যান" }, value: `${spansAt(step, true)} / ${SPAN_COUNT}`, icon: "hops" },
    { label: { en: "Time", bn: "সময়" }, value: secText(msAt(step, true)), icon: "clock" },
  ];
  const slow = slowestChild(step, true);
  if (step >= 5 && slow) chips.push({ label: { en: "Slowest span", bn: "ধীরতম স্প্যান" }, value: secText(slow.durMs), icon: "ttl" });
  chips.push({ label: { en: "Errors found", bn: "পাওয়া error" }, value: `${errorsAt(step, true)}`, icon: "server" });
  return chips;
}
