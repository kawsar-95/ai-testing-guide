import type { Chip } from "./chips.ts";
import { sceneFor, money, GAP_MIN } from "./inference-economics.ts";

/** The live numbers of each step. `live` is the gap between calls in minutes (the slider); it starts at 1. */
export function inferenceEconomicsChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, typeof live === "number" ? live : GAP_MIN);
  const chips: Chip[] = [
    { label: { en: "Per call", bn: "প্রতি কল" }, value: money(scene.perCall), icon: "download" },
    { label: { en: "Total", bn: "মোট" }, value: money(scene.total), icon: "server" },
    { label: { en: "Calls", bn: "কল" }, value: `${scene.calls}`, icon: "hops" },
  ];
  if (step >= 6) chips.push({ label: { en: "Gap", bn: "ফাঁক" }, value: `${scene.gap} min`, icon: "clock" });
  return chips;
}
