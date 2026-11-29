import type { Chip } from "./chips.ts";
import { DEFAULT_TIMEOUT_S, TIMEOUT_S, sceneFor } from "./ai-reliability-engineering.ts";

/** The live numbers of each step. `live` is the slider value: tries of the outer app loop. */
export function aiReliabilityEngineeringChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, live);
  const chips: Chip[] = [
    { label: { en: "API calls", bn: "API কল" }, value: `${scene.calls}`, icon: "server" },
    { label: { en: "App × SDK", bn: "অ্যাপ × SDK" }, value: `${scene.outer} × ${scene.sdk}`, icon: "hops" },
  ];
  if (step === 3 || step === 4) chips.push({ label: { en: "One layer", bn: "এক স্তর" }, value: `${scene.sdk}`, icon: "download" });
  if (scene.timeoutS !== null) chips.push({ label: { en: "Timeout", bn: "টাইমআউট" }, value: `${TIMEOUT_S} s / ${DEFAULT_TIMEOUT_S / 60} min`, icon: "clock" });
  return chips;
}
