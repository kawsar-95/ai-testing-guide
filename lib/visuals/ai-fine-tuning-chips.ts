import type { Chip } from "./chips.ts";
import { BASELINE_PCT, REPORTS, EXAMPLES, HOLDOUT, examplesVisible, holdoutSetApart, scored, tunedPct } from "./ai-fine-tuning.ts";

/** The live numbers of each step. `live` is the switch "holdout kept apart" (true = apart); the stage starts apart. */
export function aiFineTuningChips(step: number, live: unknown): readonly Chip[] {
  const apart = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [{ label: { en: "Prompt baseline", bn: "প্রম্পট বেসলাইন" }, value: `${BASELINE_PCT}%`, icon: "globe" }];
  if (!examplesVisible(step)) chips.push({ label: { en: "Eval reports", bn: "eval রিপোর্ট" }, value: `${REPORTS}`, icon: "clock" });
  if (examplesVisible(step)) chips.push({ label: { en: "Examples", bn: "উদাহরণ" }, value: `${EXAMPLES}`, icon: "download" });
  if (holdoutSetApart(step)) chips.push({ label: { en: "Holdout", bn: "হোল্ডআউট" }, value: `${HOLDOUT}`, icon: "server" });
  if (scored(step)) chips.push({ label: { en: "Tuned score", bn: "টিউনড স্কোর" }, value: `${tunedPct(apart)}%`, icon: "hops" });
  return chips;
}
