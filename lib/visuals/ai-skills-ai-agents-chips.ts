import type { Chip } from "./chips.ts";
import { capFrom, spendLabel, toolCallsDone, turnsUsed } from "./ai-skills-ai-agents.ts";

/** The live numbers of each step. `live` is the max_turns cap (1 to 10) from the slider. */
export function aiSkillsAiAgentsChips(step: number, live: unknown): readonly Chip[] {
  const cap = capFrom(live);
  return [
    { label: { en: "Turns / max_turns", bn: "টার্ন / max_turns" }, value: `${turnsUsed(step, cap)} / ${cap}`, icon: "hops" },
    { label: { en: "Tool calls", bn: "টুল কল" }, value: `${toolCallsDone(step, cap)}`, icon: "server" },
    { label: { en: "Spend (example)", bn: "খরচ (উদাহরণ)" }, value: spendLabel(step, cap), icon: "clock" },
  ];
}
