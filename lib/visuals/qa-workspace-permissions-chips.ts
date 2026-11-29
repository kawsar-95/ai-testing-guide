import type { Chip } from "./chips.ts";
import { GATES, sceneFor } from "./qa-workspace-permissions.ts";

/** The live numbers. `live` is the toggle "also allow Read(./.env)" (true = on); it starts off. */
export function qaWorkspacePermissionsChips(step: number, live: unknown): readonly Chip[] {
  const allowEnv = typeof live === "boolean" ? live : false;
  const scene = sceneFor(step, allowEnv);
  return [
    { label: { en: "Rules checked", bn: "রুল দেখা হয়েছে" }, value: `${scene.checked} / ${GATES.length}`, icon: "hops" },
    { label: { en: "Outcome", bn: "ফলাফল" }, value: scene.outcome ?? "…", icon: "server" },
    { label: { en: "Calls blocked", bn: "আটকানো কল" }, value: `${scene.blocked}`, icon: "globe" },
  ];
}
