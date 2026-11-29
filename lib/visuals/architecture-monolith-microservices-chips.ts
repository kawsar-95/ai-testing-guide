import type { Chip } from "./chips.ts";
import { deployUnits, levelFor, networkCalls, thingsToMonitor, undoSteps } from "./architecture-monolith-microservices.ts";

/** The live numbers of each step. `live` is the split level (0 to 4) of the slider. */
export function architectureMonolithMicroservicesChips(step: number, live: unknown): readonly Chip[] {
  const level = levelFor(step, live);
  const chips: Chip[] = [
    { label: { en: "Deploy units", bn: "ডিপ্লয় ইউনিট" }, value: `${deployUnits(level)}`, icon: "server" },
    { label: { en: "Network calls", bn: "নেটওয়ার্ক কল" }, value: `${networkCalls(level)}`, icon: "hops" },
    { label: { en: "To monitor", bn: "নজরে রাখার" }, value: `${thingsToMonitor(level)}`, icon: "globe" },
  ];
  if (step >= 5) chips.push({ label: { en: "Undo steps", bn: "আনডু ধাপ" }, value: `${undoSteps(level)}`, icon: "clock" });
  return chips;
}
