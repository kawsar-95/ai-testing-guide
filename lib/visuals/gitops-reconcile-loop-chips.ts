import type { Chip } from "./chips.ts";
import { diffCount, prunedCount, readSettings, statusAt, TOTAL } from "./gitops-reconcile-loop.ts";

/** The live numbers of each step. `live` is {auto, heal, prune}; the stage starts with all three off. */
export function gitopsReconcileLoopChips(step: number, live: unknown): readonly Chip[] {
  const s = readSettings(live);
  const chips: Chip[] = [
    { label: { en: "Differences", bn: "পার্থক্য" }, value: `${diffCount(step, s)} / ${TOTAL}`, icon: "hops" },
    { label: { en: "Status", bn: "অবস্থা" }, value: statusAt(step, s), icon: "globe" },
  ];
  if (step >= 4) chips.push({ label: { en: "Pruned", bn: "মোছা হয়েছে" }, value: `${prunedCount(step, s)}`, icon: "download" });
  return chips;
}
