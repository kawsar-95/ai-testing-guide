import type { Chip } from "./chips.ts";
import { DOCS_DEFAULT, IMPORT_TOKENS, accuracy, clampPct, freeTokens, kLabel, usedPct } from "./ai-skills-context-engineering.ts";

/** The live numbers of each step. `live` is the slider (documents, % of the window); it starts at the default. */
export function aiSkillsContextEngineeringChips(step: number, live: unknown): readonly Chip[] {
  const docs = typeof live === "number" ? clampPct(live) : DOCS_DEFAULT;
  const chips: Chip[] = [
    { label: { en: "Used", bn: "ব্যবহৃত" }, value: `${usedPct(step, docs)}%`, icon: "server" },
    { label: { en: "Free", bn: "ফাঁকা" }, value: kLabel(freeTokens(step, docs)), icon: "globe" },
    { label: { en: "Accuracy (example)", bn: "নির্ভুলতা (উদাহরণ)" }, value: `${accuracy(step, docs)}%`, icon: "clock" },
  ];
  if (step >= 7) chips.push({ label: { en: "Import adds", bn: "import যোগ করে" }, value: `+${kLabel(IMPORT_TOKENS)}`, icon: "download" });
  return chips;
}
