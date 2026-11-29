import type { Chip } from "./chips.ts";
import { BUDGET_CALLS, TOKENS_MULTI_X, callCount, kindAt, totalSeconds } from "./agent-orchestration.ts";

/** The live numbers of each step. `live` is the switch (true = workers run at the same time); the stage starts one by one. */
export function agentOrchestrationChips(step: number, live: unknown): readonly Chip[] {
  const parallel = typeof live === "boolean" ? live : false;
  const kind = kindAt(step);
  const calls = callCount(kind, parallel);
  const chips: Chip[] = [
    { label: { en: "Model calls", bn: "মডেল কল" }, value: kind === "budget" ? `${calls} / ${BUDGET_CALLS}` : `${calls}`, icon: "hops" },
    { label: { en: "Time", bn: "সময়" }, value: `${totalSeconds(kind, parallel)} s`, icon: "clock" },
  ];
  if (kind === "orchestrator") chips.push({ label: { en: "Tokens vs chat", bn: "চ্যাটের তুলনায় টোকেন" }, value: `≈ ${TOKENS_MULTI_X}×`, icon: "server" });
  return chips;
}
