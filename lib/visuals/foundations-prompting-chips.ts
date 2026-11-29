import type { Chip } from "./chips.ts";
import { ITEM_COUNT, doneVerified, givenItems, guesses } from "./foundations-prompting.ts";

/** The live numbers of each step. `live` is the check switch (true = the prompt asks for a check). */
export function foundationsPromptingChips(step: number, live: unknown): readonly Chip[] {
  const gate = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "Checklist", bn: "চেকলিস্ট" }, value: `${givenItems(step, gate).length} / ${ITEM_COUNT}` },
    { label: { en: "Guesses", bn: "অনুমান" }, value: `${guesses(step, gate)}`, icon: "hops" },
    { label: { en: "Verified", bn: "যাচাই" }, value: doneVerified(step, gate) ? "✓" : "✗", icon: "server" },
  ];
}
