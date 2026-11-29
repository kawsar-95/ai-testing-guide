import type { Chip } from "./chips.ts";
import { RETURNED, TOTAL_PARTS, defaultDiverse, edgeCases, exampleCount, examplesOn, partsOn, usableCases } from "./prompting-brief.ts";

/** The live numbers of each step. `live` is the "examples are diverse" choice (true = diverse). */
export function promptingBriefChips(step: number, live: unknown): readonly Chip[] {
  const diverse = typeof live === "boolean" ? live : defaultDiverse(step);
  const chips: Chip[] = [
    { label: { en: "Brief parts", bn: "ব্রিফের অংশ" }, value: `${partsOn(step)} / ${TOTAL_PARTS}`, icon: "server" },
    { label: { en: "Usable cases (example)", bn: "কাজের কেস (উদাহরণ)" }, value: `${usableCases(step, diverse)} / ${RETURNED}`, icon: "download" },
  ];
  if (examplesOn(step)) {
    chips.splice(1, 0, { label: { en: "Examples (advised 3–5)", bn: "উদাহরণ (পরামর্শ 3–5)" }, value: `${exampleCount(step)}`, icon: "hops" });
    chips.push({ label: { en: "Edge cases (example)", bn: "এজ কেস (উদাহরণ)" }, value: `${edgeCases(step, diverse)}`, icon: "globe" });
  }
  return chips;
}
