import type { Chip } from "./chips.ts";
import { HOOK_CAP, MAX_TURNS, failingTests, hookContinues, stopHookActive, turnsSoFar } from "./ai-concepts-agentic-loops.ts";

/** The live numbers of each step. `live` is the switch: true = the tests never pass. Starts false. */
export function aiConceptsAgenticLoopsChips(step: number, live: unknown): readonly Chip[] {
  const stuck = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [{ label: { en: "Turns", bn: "টার্ন" }, value: `${turnsSoFar(step, stuck)} / ${MAX_TURNS}`, icon: "hops" }];
  const failing = failingTests(step, stuck);
  if (failing !== null) chips.push({ label: { en: "Failing tests", bn: "ব্যর্থ টেস্ট" }, value: `${failing}` });
  if (step >= 5) chips.push({ label: { en: "Hook continues", bn: "hook-এর continue" }, value: `${hookContinues(step, stuck)} / ${HOOK_CAP}`, icon: "clock" });
  if (step >= 6) chips.push({ label: { en: "stop_hook_active", bn: "stop_hook_active" }, value: `${stopHookActive(step, stuck)}`, icon: "server" });
  return chips;
}
