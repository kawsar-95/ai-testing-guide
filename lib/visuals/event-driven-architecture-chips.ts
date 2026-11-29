import type { Chip } from "./chips.ts";
import { CONSUMERS, consumersDone, duplicateEffects, missedByLate, modeOf, producerCalls } from "./event-driven-architecture.ts";

/** The live numbers of each step. `live` is the mode ("pubsub" or "stream"); the stage starts in pub/sub. */
export function eventDrivenArchitectureChips(step: number, live: unknown): readonly Chip[] {
  const mode = modeOf(live);
  const chips: Chip[] = [
    { label: { en: "Producer calls", bn: "প্রোডিউসারের কল" }, value: `${producerCalls(step)}`, icon: "hops" },
    { label: { en: "Consumers done", bn: "কনজিউমার শেষ করেছে" }, value: `${consumersDone(step)} / ${CONSUMERS.length}`, icon: "server" },
  ];
  if (step >= 5) chips.push({ label: { en: "Events missed", bn: "ইভেন্ট ছুটেছে" }, value: `${missedByLate(mode)}`, icon: "download" });
  if (step >= 6) chips.push({ label: { en: "Duplicate effects", bn: "বাড়তি ফল" }, value: `${duplicateEffects(step)}`, icon: "clock" });
  return chips;
}
