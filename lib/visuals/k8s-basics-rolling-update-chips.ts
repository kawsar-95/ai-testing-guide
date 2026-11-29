import type { Chip } from "./chips.ts";
import { sceneFor, type Mode } from "./k8s-basics-rolling-update.ts";

/** The live numbers of each step. `live` is the mode of the switch: "image" (default) or "replicas". */
export function k8sBasicsRollingUpdateChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "replicas" ? "replicas" : "image";
  const scene = sceneFor(step, mode);
  const chips: Chip[] = [
    { label: { en: "Desired", bn: "কাঙ্ক্ষিত" }, value: `${scene.desired}`, icon: "server" },
    { label: { en: "Ready", bn: "প্রস্তুত" }, value: `${scene.ready} / ${scene.desired}`, icon: "hops" },
    { label: { en: "ReplicaSets", bn: "ReplicaSet সংখ্যা" }, value: `${scene.replicaSets}`, icon: "globe" },
  ];
  if (scene.newExists) {
    chips.push({ label: { en: "Old / new Pods", bn: "পুরোনো / নতুন Pod" }, value: `${scene.oldPods.length} / ${scene.newPods.length}`, icon: "download" });
  }
  return chips;
}
