import type { Chip } from "./chips.ts";
import { DAYS_SINCE_CUTOFF, apiFor, factsAfterCutoff, hasAnswer, sourceFor } from "./parametric-memory.ts";

/** The live numbers. `live` is the docs switch (true = docs given); the stage starts with no docs. */
export function parametricMemoryChips(step: number, live: unknown): readonly Chip[] {
  const docs = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [];
  if (step === 0) chips.push({ label: { en: "Knowledge kept in", bn: "জ্ঞান থাকে" }, value: "weights", icon: "server" });
  if (step >= 1) chips.push({ label: { en: "Days since cutoff", bn: "কাটঅফের পর দিন" }, value: `${DAYS_SINCE_CUTOFF}`, icon: "clock" });
  chips.push({ label: { en: "New facts in weights", bn: "weights-এ নতুন তথ্য" }, value: `${factsAfterCutoff()}`, icon: "globe" });
  if (hasAnswer(step)) {
    chips.push({ label: { en: "Answer from", bn: "উত্তর আসে" }, value: sourceFor(docs), icon: "download" });
    chips.push({ label: { en: "API in answer", bn: "উত্তরের API" }, value: apiFor(docs), icon: "server" });
  }
  return chips;
}
