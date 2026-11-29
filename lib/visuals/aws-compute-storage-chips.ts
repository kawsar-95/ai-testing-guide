import type { Chip } from "./chips.ts";
import { computeCents, ebsCents, formatCents, stateAt } from "./aws-compute-storage.ts";

/** The live numbers of each step. `live` is the slider (hours stopped); the stage starts at 240. */
export function awsComputeStorageChips(step: number, live: unknown): readonly Chip[] {
  return [
    { label: { en: "Compute", bn: "কম্পিউট খরচ" }, value: formatCents(computeCents(step)), icon: "clock" },
    { label: { en: "Disk (EBS)", bn: "ডিস্ক খরচ (EBS)" }, value: formatCents(ebsCents(step, live)), icon: "download" },
    { label: { en: "State", bn: "অবস্থা (state)" }, value: stateAt(step), icon: "server" },
  ];
}
