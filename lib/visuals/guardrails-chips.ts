import type { Chip } from "./chips.ts";
import { formatBp, layersFromMask, layersOn, reachBp, unseenBp } from "./guardrails.ts";

/** The live numbers of each step. `live` is the layer mask (a number, 15 = all four on). The miss rates are example numbers. */
export function guardrailsChips(step: number, live: unknown): readonly Chip[] {
  void step;
  const layers = layersFromMask(live);
  return [
    { label: { en: "Layers on", bn: "চালু স্তর" }, value: `${layersOn(layers)} / 4`, icon: "server" },
    { label: { en: "Upload gets out", bn: "আপলোড বেরোনোর সম্ভাবনা" }, value: formatBp(reachBp(layers)), icon: "download" },
    { label: { en: "Out and unseen", bn: "বেরোনো ও অদেখা" }, value: formatBp(unseenBp(layers)), icon: "globe" },
  ];
}
