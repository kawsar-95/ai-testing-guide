import type { Chip } from "./chips.ts";
import { formatTokens, inputTokensAt, spanCount, toolSecondsAt } from "./ai-observability.ts";

/** The live numbers of each step. `live` is the switch "record prompt text" (true = on); it starts off. */
export function aiObservabilityChips(step: number, live: unknown): readonly Chip[] {
  const recording = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [{ label: { en: "Spans", bn: "স্প্যান" }, value: `${spanCount(step)}`, icon: "hops" }];
  if (step < 2) chips.push({ label: { en: "Traces", bn: "ট্রেস" }, value: "1", icon: "globe" });
  if (step >= 2) chips.push({ label: { en: "Input tokens", bn: "ইনপুট টোকেন" }, value: formatTokens(inputTokensAt(step)), icon: "download" });
  if (step >= 3) chips.push({ label: { en: "Tool span", bn: "টুল স্প্যান" }, value: `${toolSecondsAt(step)} s`, icon: "clock" });
  if (step >= 2) chips.push({ label: { en: "Prompt text", bn: "প্রম্পট টেক্সট" }, value: recording ? "on" : "off", icon: "server" });
  return chips;
}
