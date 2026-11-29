import type { Chip } from "./chips.ts";
import { LAYER_IDS, decisionRiskPct, fooledPct, layerCount, pctText } from "./ai-guardrails.ts";

/** The live numbers of each step. `live` is the four layer switches (true = on); all start on. Rates are example numbers. */
export function aiGuardrailsChips(step: number, live: unknown): readonly Chip[] {
  return [
    { label: { en: "Layers on", bn: "চালু স্তর" }, value: `${layerCount(step, live)} / ${LAYER_IDS.length}`, icon: "hops" },
    { label: { en: "Model fooled", bn: "মডেল প্রতারিত" }, value: pctText(fooledPct(step, live)), icon: "server" },
    { label: { en: "Decision at risk", bn: "সিদ্ধান্তের ঝুঁকি" }, value: pctText(decisionRiskPct(step, live)), icon: "ttl" },
  ];
}
