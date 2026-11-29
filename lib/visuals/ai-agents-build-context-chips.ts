import type { Chip } from "./chips.ts";
import { LIMIT, clampSize, fmtK, ruleKept, sceneFor } from "./ai-agents-build-context.ts";

/** The live numbers of each step. `live` is the size of one big tool output, in tokens (example numbers). */
export function aiAgentsBuildContextChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, clampSize(live));
  const kept = ruleKept(step);
  return [
    { label: { en: "Used", bn: "ব্যবহৃত" }, value: `${fmtK(scene.used)} / ${fmtK(LIMIT)}`, icon: "download" },
    { label: { en: "Window left", bn: "জায়গা বাকি" }, value: fmtK(LIMIT - scene.used), icon: "server" },
    { label: { en: "Turn", bn: "টার্ন" }, value: `${scene.turn}`, icon: "clock" },
    { label: { en: "Rule kept", bn: "নিয়ম আছে" }, value: kept === null ? "—" : kept ? "✓" : "✗" },
  ];
}
