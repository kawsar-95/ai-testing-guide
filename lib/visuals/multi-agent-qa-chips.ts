import type { Chip } from "./chips.ts";
import { AGENT_COUNT, FILE_COUNT, agentsRun, filesWritten, gateAt, openQuestions } from "./multi-agent-qa.ts";

/** The live numbers of each step. `live` is the ambiguity switch (true = ambiguous story); the stage starts clear. */
export function multiAgentQaChips(step: number, live: unknown): readonly Chip[] {
  const ambiguous = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Agents run", bn: "চলা এজেন্ট" }, value: `${agentsRun(step, ambiguous)} / ${AGENT_COUNT}`, icon: "server" },
    { label: { en: "Files written", bn: "লেখা ফাইল" }, value: `${filesWritten(step, ambiguous)} / ${FILE_COUNT}`, icon: "download" },
    { label: { en: "Open questions", bn: "খোলা প্রশ্ন" }, value: `${openQuestions(ambiguous)}`, icon: "hops" },
  ];
  if (step >= 4) chips.push({ label: { en: "Gate", bn: "গেট" }, value: gateAt(step, ambiguous) ?? "—", icon: "globe" });
  return chips;
}
