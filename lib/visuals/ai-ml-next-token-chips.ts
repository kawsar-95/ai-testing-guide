import type { Chip } from "./chips.ts";
import { RUNS, TOKENS, clampT, distinct, passes, topSharePct } from "./ai-ml-next-token.ts";

/** The live numbers of each step. `live` is the temperature from the slider (a number). */
export function aiMlNextTokenChips(step: number, live: unknown): readonly Chip[] {
  const t = clampT(live);
  const chips: Chip[] = [{ label: { en: "Temperature", bn: "তাপমাত্রা" }, value: t.toFixed(1), icon: "clock" }];
  if (step < 1) {
    chips.push({ label: { en: "Token options", bn: "টোকেনের বিকল্প" }, value: `${TOKENS.length}`, icon: "hops" });
    return chips;
  }
  chips.push({ label: { en: "Top token share", bn: "সেরা টোকেনের ভাগ" }, value: `${topSharePct(t)}%`, icon: "download" });
  if (step >= 3) chips.push({ label: { en: "Distinct answers", bn: "আলাদা উত্তর" }, value: `${distinct(t)} / ${RUNS}`, icon: "globe" });
  if (step >= 5) chips.push({ label: { en: "Property score", bn: "প্রপার্টি স্কোর" }, value: `${passes(t)} / ${RUNS}`, icon: "server" });
  return chips;
}
