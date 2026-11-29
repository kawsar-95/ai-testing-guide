import type { Chip } from "./chips.ts";
import { clampMax, resultAt, turnsUsed } from "./harness-agent-loop.ts";

/** The live numbers of each step. `live` is the max_turns slider (a number); it starts at the default. */
export function harnessAgentLoopChips(step: number, live: unknown): readonly Chip[] {
  const max = clampMax(live);
  return [
    { label: { en: "Turns used", bn: "টার্ন ব্যবহার" }, value: `${turnsUsed(step, max)} / ${max}`, icon: "hops" },
    { label: { en: "max_turns", bn: "সর্বোচ্চ টার্ন" }, value: `${max}`, icon: "ttl" },
    { label: { en: "Result", bn: "ফলাফল" }, value: resultAt(step, max), icon: "download" },
  ];
}
