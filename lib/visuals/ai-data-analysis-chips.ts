import type { Chip } from "./chips.ts";
import { gap, groupSum, handCount, newRows, FAILED_TOTAL, ROWS, STEP } from "./ai-data-analysis.ts";

/** The live numbers of each step. `live` is the check switch (true = you check the code); the stage starts with the check on. */
export function aiDataAnalysisChips(step: number, live: unknown): readonly Chip[] {
  const checked = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [{ label: { en: "Rows loaded", bn: "লোড হওয়া সারি" }, value: `${ROWS}`, icon: "download" }];
  if (step >= STEP.answer) {
    const total = handCount(step, checked) === null ? "?" : `${FAILED_TOTAL}`;
    chips.push({ label: { en: "Groups / total", bn: "গ্রুপ / মোট" }, value: `${groupSum(step, checked)} / ${total}`, icon: "server" });
  }
  if (step >= STEP.check) {
    const g = gap(step, checked);
    chips.push({ label: { en: "Gap", bn: "ফারাক" }, value: g === null ? "?" : `${g}`, icon: "hops" });
  }
  if (step >= STEP.stale) chips.push({ label: { en: "New rows", bn: "নতুন সারি" }, value: `+${newRows(step)}`, icon: "clock" });
  return chips;
}
