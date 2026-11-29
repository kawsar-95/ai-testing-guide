import type { Chip } from "./chips.ts";
import { GENERATED, checksDone, errorPercent, itemsAt } from "./synthetic-data-dspy.ts";

/** The live numbers of each step. `live` is the verification switch (true = on); the stage starts with it on. */
export function syntheticDataDspyChips(step: number, live: unknown): readonly Chip[] {
  const verify = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "In the set", bn: "সেটে আইটেম" }, value: `${itemsAt(step, verify)} / ${GENERATED}`, icon: "download" },
    { label: { en: "Checks run", bn: "যাচাই চলেছে" }, value: `${checksDone(step, verify)} / 3`, icon: "hops" },
  ];
  if (step >= 6) chips.push({ label: { en: "Sample error", bn: "নমুনায় ভুল" }, value: errorPercent(verify), icon: "globe" });
  return chips;
}
