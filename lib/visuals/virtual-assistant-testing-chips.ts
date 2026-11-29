import type { Chip } from "./chips.ts";
import {
  FALLBACK_CASES,
  HANDOFF_CASES,
  INTENTS,
  answeredRate,
  fallbackCorrect,
  handoffCorrectAt,
  intentAccuracy,
  normalEscalatedPct,
  overallAccuracy,
  thresholdOf,
  totalUtterances,
  worstIntentAccuracy,
} from "./virtual-assistant-testing.ts";

/** The live numbers of each step (example numbers). `live` is the confidence threshold (0.3 to 0.9, default 0.6). */
export function virtualAssistantTestingChips(step: number, live: unknown): readonly Chip[] {
  const t = thresholdOf(live);
  const chips: Chip[] = [{ label: { en: "Threshold", bn: "থ্রেশহোল্ড" }, value: t.toFixed(1), icon: "clock" }];

  if (step <= 0) chips.push({ label: { en: "Utterances", bn: "উক্তি" }, value: `${totalUtterances()}`, icon: "download" });
  else if (step === 1) chips.push({ label: { en: "Answered", bn: "উত্তর দেওয়া" }, value: `${answeredRate(live)}%`, icon: "globe" });
  else if (step === 2) chips.push({ label: { en: "Fallback", bn: "ফলব্যাক" }, value: `${fallbackCorrect(live)} / ${FALLBACK_CASES}`, icon: "hops" });
  else if (step === 3) chips.push({ label: { en: "Handoff", bn: "হ্যান্ডঅফ" }, value: `${handoffCorrectAt(step, live)} / ${HANDOFF_CASES}`, icon: "server" });
  else if (step === 4) {
    for (const i of INTENTS) chips.push({ label: { en: i.id === "billing" ? "Billing" : "Cancel", bn: i.id === "billing" ? "বিলিং" : "ক্যান্সেল" }, value: `${intentAccuracy(i.id)}%`, icon: "server" });
  } else if (step === 5) {
    chips.push({ label: { en: "Overall", bn: "মোট" }, value: `${overallAccuracy()}%`, icon: "globe" });
    chips.push({ label: { en: "Worst intent", bn: "সবচেয়ে খারাপ intent" }, value: `${worstIntentAccuracy()}%`, icon: "hops" });
  } else {
    // Steps 6 and 7: the two extremes of the handoff, whatever the threshold.
    chips.length = 0;
    chips.push({ label: { en: "Handoff", bn: "হ্যান্ডঅফ" }, value: `${handoffCorrectAt(step, live)} / ${HANDOFF_CASES}`, icon: "server" });
    chips.push({ label: { en: "Normal escalated", bn: "সাধারণ অনুরোধ escalate" }, value: `${normalEscalatedPct(step)}%`, icon: "hops" });
  }
  return chips;
}
