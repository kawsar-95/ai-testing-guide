import type { Chip } from "./chips.ts";
import { CHECKS, HANDOFF_AGENT, acceptedCount, focusChecks, handedOff, runsSeen, subtypeOf } from "./ai-agents-final-output.ts";

/** The live numbers of each step. `live` is the switch: is `structured_output` present in run 1 (true = present). */
export function aiAgentsFinalOutputChips(step: number, live: unknown): readonly Chip[] {
  const present = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Subtype", bn: "সাবটাইপ" }, value: subtypeOf(step) ?? "—", icon: "server" },
    { label: { en: "Checks passed", bn: "পাস হওয়া চেক" }, value: `${focusChecks(step, present)} / ${CHECKS.length}`, icon: "hops" },
    { label: { en: "Runs accepted", bn: "গ্রহণ করা রান" }, value: `${acceptedCount(step, present)} / ${runsSeen(step)}`, icon: "download" },
  ];
  if (handedOff(step)) chips.push({ label: { en: "last_agent", bn: "last_agent (শেষ এজেন্ট)" }, value: HANDOFF_AGENT, icon: "globe" });
  return chips;
}
