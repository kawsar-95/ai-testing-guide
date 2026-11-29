import type { Chip } from "./chips.ts";
import { confidenceAt, confirmedCount, sourcesAt, timeLeftMin } from "./agentic-qa-test-charters.ts";

const CONF_VALUE = { none: "–", low: "Low", medium: "Medium", high: "High" } as const;

/** The live numbers of each step. `live` is the switch "only the code supports it" (true = R6, code only). */
export function agenticQaTestChartersChips(step: number, live: unknown): readonly Chip[] {
  const codeOnly = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "Sources agreeing", bn: "একমত উৎস" }, value: `${sourcesAt(step, codeOnly)}`, icon: "download" },
    { label: { en: "Confidence", bn: "আস্থা" }, value: CONF_VALUE[confidenceAt(step, codeOnly)], icon: "globe" },
    { label: { en: "Time box left", bn: "টাইম বক্স বাকি" }, value: `${timeLeftMin(step)} min`, icon: "clock" },
    { label: { en: "Rules confirmed", bn: "নিশ্চিত রুল" }, value: `${confirmedCount(step, codeOnly)} / 1`, icon: "server" },
  ];
}
