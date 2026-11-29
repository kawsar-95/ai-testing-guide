import type { Chip } from "./chips.ts";
import { amounts, asMode, evidenceSaved, EVIDENCE_TOTAL, firstWrongLayer, layersChecked, refValid } from "./agentic-qa-test-execution.ts";

/** The live numbers of each step. `live` is the mode of the control: "same", "api" or "row". */
export function agenticQaTestExecutionChips(step: number, live: unknown): readonly Chip[] {
  const mode = asMode(live);
  const chips: Chip[] = [
    { label: { en: "Layers checked", bn: "যাচাই করা স্তর" }, value: `${layersChecked(step)} / 3`, icon: "server" },
    { label: { en: "Evidence saved", bn: "জমানো প্রমাণ" }, value: `${evidenceSaved(step)} / ${EVIDENCE_TOTAL}`, icon: "download" },
    { label: { en: "Old ref @e1", bn: "পুরোনো ref @e1" }, value: refValid(step) ? "✓" : "✗", icon: "hops" },
  ];
  if (step >= 6) {
    const wrong = firstWrongLayer(mode);
    chips.push({ label: { en: "First wrong layer", bn: "প্রথম ভুল স্তর" }, value: wrong === null ? "—" : wrong === "db" ? "DB" : wrong.toUpperCase(), icon: "globe" });
  } else if (step >= 5) {
    const a = amounts(mode);
    chips.push({ label: { en: "UI / API / DB", bn: "UI / API / DB" }, value: `${a.ui} / ${a.api} / ${a.db}`, icon: "globe" });
  }
  return chips;
}
