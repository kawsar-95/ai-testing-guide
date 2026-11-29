import type { Chip } from "./chips.ts";
import { GRACE_SECONDS, HEARTBEAT_STEP, NODES, bestNode, feasibleNodes, podPhase, readyFor, silenceFor } from "./k8s-architecture-create-pod.ts";

/** The live numbers of each step. `live` is the silence slider (seconds, a number); before it is moved each step has its own default. */
export function k8sArchitectureCreatePodChips(step: number, live: unknown): readonly Chip[] {
  const phase = podPhase(step);
  const chips: Chip[] = [{ label: { en: "Pod", bn: "পড" }, value: phase === "none" ? "–" : phase, icon: "server" }];
  if (step >= HEARTBEAT_STEP) {
    const silence = silenceFor(step, live);
    chips.push({ label: { en: "Silence", bn: "নীরবতা" }, value: `${silence} / ${GRACE_SECONDS} s`, icon: "clock" });
    chips.push({ label: { en: "Ready", bn: "রেডি" }, value: readyFor(silence), icon: "globe" });
    return chips;
  }
  if (step >= 2) chips.push({ label: { en: "Feasible nodes", bn: "উপযুক্ত নোড" }, value: `${feasibleNodes().length} / ${NODES.length}`, icon: "hops" });
  if (step >= 3) {
    const best = bestNode();
    chips.push({ label: { en: "Best node", bn: "সেরা নোড" }, value: `${best.id} · ${best.score}`, icon: "download" });
  }
  if (chips.length < 2) chips.push({ label: { en: "Nodes", bn: "নোড" }, value: `${NODES.length}`, icon: "hops" });
  return chips;
}
