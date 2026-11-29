import type { Chip } from "./chips.ts";
import { HOOK_CAP, BUDGET_CENTS, clampTurns, money, sceneFor } from "./ai-agents-stop-check.ts";

/** The live numbers of each step. `live` is the max_turns slider (a number from 1 to 30). */
export function aiAgentsStopCheckChips(step: number, live: unknown): readonly Chip[] {
  const maxTurns = clampTurns(live);
  const scene = sceneFor(step, maxTurns);
  const chips: Chip[] = [
    { label: { en: "Turns / max_turns", bn: "টার্ন / max_turns" }, value: `${scene.turns} / ${maxTurns}`, icon: "hops" },
    { label: { en: "Spend / max_budget_usd", bn: "খরচ / max_budget_usd" }, value: `${money(scene.cents)} / ${money(BUDGET_CENTS)}`, icon: "download" },
    { label: { en: "Exit", bn: "বের হওয়া" }, value: scene.exit ?? "—", icon: "server" },
  ];
  if (step >= 5) chips.push({ label: { en: "Hook continues", bn: "হুক চালু রাখা" }, value: `${scene.hook} / ${HOOK_CAP}`, icon: "clock" });
  return chips;
}
