import type { Chip } from "./chips.ts";
import { MAX_TURNS_DEFAULT, WORKFLOW_FIXED, decisionsSoFar, toolCallsSoFar, workflowDone } from "./ai-agents-agent-basics.ts";

/** The live numbers of each step. `live` is the switch (true = the first fix fails); the stage starts with false. */
export function aiAgentsAgentBasicsChips(step: number, live: unknown): readonly Chip[] {
  const retry = live === true;
  const chips: Chip[] = [
    { label: { en: "Workflow steps", bn: "Workflow ধাপ" }, value: `${workflowDone(step)} / ${WORKFLOW_FIXED}`, icon: "hops" },
    { label: { en: "Tool calls", bn: "টুল কল" }, value: `${toolCallsSoFar(step, retry)}`, icon: "server" },
    { label: { en: "Decisions", bn: "সিদ্ধান্ত" }, value: `${decisionsSoFar(step, retry)}`, icon: "clock" },
  ];
  if (step >= 7) chips.push({ label: { en: "max_turns", bn: "max_turns সীমা" }, value: MAX_TURNS_DEFAULT, icon: "ttl" });
  return chips;
}
