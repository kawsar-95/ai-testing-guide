import type { Chip } from "./chips.ts";
import { MAX_TURNS, sceneFor } from "./ai-engineering-ai-agents.ts";

/** The live numbers of each step. `live` is the switch (true = the task can be done); it starts true. */
export function aiEngineeringAiAgentsChips(step: number, live: unknown): readonly Chip[] {
  const doable = typeof live === "boolean" ? live : true;
  const scene = sceneFor(step, doable);
  return [
    { label: { en: "Turns", bn: "টার্ন" }, value: `${scene.turns} / ${MAX_TURNS}`, icon: "hops" },
    { label: { en: "Messages", bn: "মেসেজ" }, value: `${scene.messages}`, icon: "download" },
    { label: { en: "stop_reason", bn: "stop_reason" }, value: scene.stopReason ?? "–", icon: "server" },
  ];
}
