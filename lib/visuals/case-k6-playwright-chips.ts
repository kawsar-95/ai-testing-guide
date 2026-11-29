import type { Chip } from "./chips.ts";
import { DAILY_LIMIT, effectiveRun, passedCount, sentToday, showVerdict, skippedSoFar, THRESHOLD_IDS, vusNow, type Run } from "./case-k6-playwright.ts";

/** The live numbers of each step. `live` is the run number on the same UTC day (1 or 2); the stage starts at run 1. */
export function caseK6PlaywrightChips(step: number, live: unknown): readonly Chip[] {
  const chosen: Run = live === 2 ? 2 : 1;
  const run = effectiveRun(step, chosen);
  const chips: Chip[] = [
    { label: { en: "VUs now", bn: "এখন VU" }, value: `${vusNow(step)}`, icon: "hops" },
    { label: { en: "Sent today", bn: "আজ পাঠানো" }, value: `${sentToday(step, run)} / ${DAILY_LIMIT}`, icon: "server" },
    { label: { en: "Skipped", bn: "স্কিপ" }, value: `${skippedSoFar(step, run)}`, icon: "download" },
  ];
  if (showVerdict(step)) chips.push({ label: { en: "Thresholds ok", bn: "থ্রেশহোল্ড ঠিক" }, value: `${passedCount(run)} / ${THRESHOLD_IDS.length}`, icon: "clock" });
  return chips;
}
