import type { Chip } from "./chips.ts";
import { AGENT_IDS, MULTI, SINGLE, agentsRun, badClaimLive, defectsCaught, DEFECTS_PLANTED, realSources } from "./multi-agent-cascade.ts";

/** The live numbers of each step. `live` is the reviewer's source check (true = on); the stage starts with it on. */
export function multiAgentCascadeChips(step: number, live: unknown): readonly Chip[] {
  const checkOn = typeof live === "boolean" ? live : true;
  const src = realSources(step);
  const chips: Chip[] = [{ label: { en: "Real sources", bn: "আসল সোর্স" }, value: `${src.real} / ${src.listed}`, icon: "globe" }];
  if (step < 7) chips.push({ label: { en: "Agents run", bn: "চলা agent" }, value: `${agentsRun(step, checkOn)} / ${AGENT_IDS.length}`, icon: "server" });
  if (step >= 5) chips.push({ label: { en: "Defects caught", bn: "ধরা বাগ" }, value: `${defectsCaught(step, checkOn)} / ${DEFECTS_PLANTED}`, icon: "hops" });
  if (step >= 6) chips.push({ label: { en: "Bad claims live", bn: "চালু ভুল দাবি" }, value: `${badClaimLive(step, checkOn) ? 1 : 0}`, icon: "download" });
  if (step >= 7) chips.push({ label: { en: "Tokens: chain vs one", bn: "টোকেন: চেইন বনাম একটা" }, value: `${MULTI.tokens} vs ${SINGLE.tokens}`, icon: "clock" });
  return chips;
}
