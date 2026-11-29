import type { Chip } from "./chips.ts";
import { EVICTION_WAIT_MIN, clampNodes, copiesRunning, quorumNeeded, splitSizes } from "./clustering.ts";

/** The live numbers of each step. `live` is the cluster size (3 to 7) from the slider; the stage starts at 5. */
export function clusteringChips(step: number, live: unknown): readonly Chip[] {
  const n = clampNodes(live);
  const split = splitSizes(n);
  const chips: Chip[] = [{ label: { en: "Quorum needs", bn: "কোরাম লাগে" }, value: `${quorumNeeded(n)} of ${n}`, icon: "server" }];
  if (step >= 2) chips.push({ label: { en: "Left / right", bn: "বাম / ডান" }, value: `${split.left} / ${split.right}`, icon: "globe" });
  chips.push({ label: { en: "Copies running", bn: "চলছে কপি" }, value: `${copiesRunning(step, n)}`, icon: "download" });
  if (step === 1) chips.push({ label: { en: "Eviction wait", bn: "এভিকশন অপেক্ষা" }, value: `${EVICTION_WAIT_MIN} min`, icon: "clock" });
  return chips;
}
