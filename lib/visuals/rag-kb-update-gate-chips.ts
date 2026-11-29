import type { Chip } from "./chips.ts";
import { passRate, sceneFor, type Mode } from "./rag-kb-update-gate.ts";

/** The live numbers of each step. `live` is the mode ("generated" or "handwritten"); the stage starts generated. */
export function ragKbUpdateGateChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "handwritten" ? "handwritten" : "generated";
  const scene = sceneFor(step, mode);
  const chips: Chip[] = [{ label: { en: "Scenarios", bn: "সিনারিও" }, value: `${scene.total}`, icon: "download" }];
  if (scene.judged) {
    const f = scene.failedByTag;
    chips.push({ label: { en: "Failed llm / retr. / hist.", bn: "ব্যর্থ llm / retr. / hist." }, value: `${f.llm} / ${f.retrieval} / ${f.history}`, icon: "hops" });
    chips.push({ label: { en: "Pass rate", bn: "পাসের হার" }, value: passRate(step, mode), icon: "clock" });
  }
  chips.push({ label: { en: "Gate", bn: "গেট" }, value: scene.gate === "waiting" ? "–" : scene.gate, icon: "server" });
  return chips;
}
