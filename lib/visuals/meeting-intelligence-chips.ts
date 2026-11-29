import type { Chip } from "./chips.ts";
import { gap, LAST_STEP, summaryRules, testRules, transcriptRules } from "./meeting-intelligence.ts";

/** The live numbers of each step. `live` is the switch (true = check against the transcript); the stage starts with trust. */
export function meetingIntelligenceChips(step: number, live: unknown): readonly Chip[] {
  const checked = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Transcript rules", bn: "ট্রান্সক্রিপ্টের নিয়ম" }, value: `${transcriptRules(step)}`, icon: "download" },
    { label: { en: "Summary rules", bn: "সারাংশের নিয়ম" }, value: `${summaryRules(step)}`, icon: "server" },
    { label: { en: "Gap", bn: "ফাঁক" }, value: `${gap(step, checked)}`, icon: "hops" },
  ];
  if (step >= LAST_STEP) chips.push({ label: { en: "Test rules", bn: "টেস্টের নিয়ম" }, value: `${testRules(step, checked)} / ${transcriptRules(step)}`, icon: "clock" });
  return chips;
}
