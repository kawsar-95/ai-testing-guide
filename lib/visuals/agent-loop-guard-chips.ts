import type { Chip } from "./chips.ts";
import { dollars, limitFromLive, sceneFor } from "./agent-loop-guard.ts";

/** The live numbers of each step. `live` is the recursion limit of the slider (26 = no limit). */
export function agentLoopGuardChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, limitFromLive(live));
  const plus = scene.open ? "+" : "";
  return [
    { label: { en: "Model calls", bn: "মডেল কল" }, value: `${scene.modelCalls}${plus}`, icon: "server" },
    { label: { en: "Tool calls", bn: "টুল কল" }, value: `${scene.toolCalls}${plus}`, icon: "hops" },
    { label: { en: "Cost (example)", bn: "খরচ (উদাহরণ)" }, value: `${dollars(scene.costCents)}${plus}`, icon: "download" },
    { label: { en: "Limit", bn: "সীমা" }, value: scene.limit === null ? "∞" : `${scene.limit}`, icon: "ttl" },
  ];
}
