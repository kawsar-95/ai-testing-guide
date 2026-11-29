import type { Chip } from "./chips.ts";
import { FAIL_STEP, INTERNET_STEP, checksToFind, layerCount, layerNow, type Model } from "./osi-model.ts";

/** The live numbers of each step. `live` is the model switch ("osi" or "internet"); the stage starts on "osi". */
export function osiModelChips(step: number, live: unknown): readonly Chip[] {
  const model: Model = live === "internet" ? "internet" : "osi";
  const chips: Chip[] = [
    { label: { en: "Layers", bn: "লেয়ার" }, value: `${layerCount(model)}`, icon: "server" },
    { label: { en: "Layer now", bn: "এখন লেয়ার" }, value: layerNow(step), icon: "hops" },
  ];
  if (step >= INTERNET_STEP) chips.push({ label: { en: "Model", bn: "মডেল" }, value: model === "osi" ? "OSI" : "Internet", icon: "globe" });
  if (step >= FAIL_STEP) chips.push({ label: { en: "Checks", bn: "পরীক্ষা" }, value: `${checksToFind(model)} / ${layerCount(model)}`, icon: "download" });
  return chips;
}
