import type { Chip } from "./chips.ts";
import { sceneFor, usd4 } from "./ai-model-routing.ts";

/** The live numbers of each step. `live` is the share (0 to 100) of questions sent to Haiku. */
export function aiModelRoutingChips(step: number, live: unknown): readonly Chip[] {
  const s = sceneFor(step, live);
  const chips: Chip[] = [
    { label: { en: "Cost a day", bn: "দৈনিক খরচ" }, value: `$${s.dayUsd}`, icon: "clock" },
    { label: { en: "Solved a day", bn: "দিনে সমাধান" }, value: s.solved.toLocaleString("en-US"), icon: "server" },
  ];
  if (step >= 3) chips.push({ label: { en: "Per solved", bn: "প্রতি সমাধানে" }, value: usd4(s.perSolvedMicro), icon: "download" });
  return chips;
}
