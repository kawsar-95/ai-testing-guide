import type { Chip } from "./chips.ts";
import { healed, passing, skipped, totalAt } from "./playwright-claude-loop.ts";

/** The live numbers of each step. `live` is the switch "product bug present" (true = a real bug); the stage starts with no bug. */
export function playwrightClaudeLoopChips(step: number, live: unknown): readonly Chip[] {
  const bug = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "Passing", bn: "পাস করছে" }, value: `${passing(step, bug)} / ${totalAt(step)}`, icon: "server" },
    { label: { en: "Healed", bn: "সারানো" }, value: `${healed(step, bug)}`, icon: "download" },
    { label: { en: "Skipped", bn: "স্কিপ করা" }, value: `${skipped(step, bug)}`, icon: "hops" },
  ];
}
