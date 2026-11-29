import type { Chip } from "./chips.ts";
import { clampR, edgeMinutes, fewerTimes, nodeCount, visitedAt } from "./uber-eta-partitions.ts";

/** The live numbers of each step. `live` is the slider (the radius of the example city). */
export function uberEtaPartitionsChips(step: number, live: unknown): readonly Chip[] {
  const r = clampR(live);
  const chips: Chip[] = [{ label: { en: "Nodes n", bn: "নোড n" }, value: `${nodeCount(r)}`, icon: "globe" }];
  if (step >= 2) chips.push({ label: { en: "Visited", bn: "ঘোরা নোড" }, value: `${visitedAt(step, r)} / ${nodeCount(r)}`, icon: "hops" });
  if (step >= 1) chips.push({ label: { en: "One road", bn: "একটা রাস্তা" }, value: `${edgeMinutes(step)} min`, icon: "clock" });
  if (step >= 6) chips.push({ label: { en: "Fewer visits", bn: "কম ঘোরা" }, value: `${fewerTimes(r).toFixed(1)}×`, icon: "download" });
  return chips;
}
