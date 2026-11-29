import type { Chip } from "./chips.ts";
import { copiesEqual, lockWaitMs, logCount, shiftChars } from "./google-docs-ot.ts";

/** The live numbers of each step. `live` is the Transform edits switch (true = on); the stage starts with it on. */
export function googleDocsOtChips(step: number, live: unknown): readonly Chip[] {
  const on = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Edits in the log", bn: "লগে এডিট" }, value: `${logCount(step)} / 2`, icon: "server" },
    { label: { en: "Position shift", bn: "জায়গা সরানো" }, value: step >= 4 && step <= 6 ? `+${shiftChars(on)}` : "0", icon: "hops" },
  ];
  if (step >= 5 && step <= 6) chips.push({ label: { en: "Copies equal", bn: "কপি এক" }, value: copiesEqual(on) ? "yes" : "no", icon: "globe" });
  if (step >= 7) chips.push({ label: { en: "Wait with a lock", bn: "লকে অপেক্ষা" }, value: `${lockWaitMs()} ms`, icon: "clock" });
  return chips;
}
