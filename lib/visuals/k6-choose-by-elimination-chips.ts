import type { Chip } from "./chips.ts";
import { JS_SHARE_PERCENT, LANGUAGE_NAME, TOTAL_TOOLS, leftCount, removedCount, toLanguage } from "./k6-choose-by-elimination.ts";

/** The live numbers of each step. `live` is the team language ("javascript" or "python"); the stage starts with JavaScript. */
export function k6ChooseByEliminationChips(step: number, live: unknown): readonly Chip[] {
  const lang = toLanguage(live);
  const chips: Chip[] = [
    { label: { en: "Tools left", bn: "বাকি টুল" }, value: `${leftCount(step, lang)} / ${TOTAL_TOOLS}`, icon: "server" },
    { label: { en: "Removed", bn: "বাদ গেছে" }, value: `${removedCount(step, lang)}`, icon: "hops" },
  ];
  if (step >= 2) chips.push({ label: { en: "Team language", bn: "টিমের ভাষা" }, value: LANGUAGE_NAME[lang], icon: "globe" });
  if (step >= 2 && lang === "javascript") chips.push({ label: { en: "Use JavaScript", bn: "JavaScript ব্যবহার" }, value: `${JS_SHARE_PERCENT} %`, icon: "download" });
  return chips;
}
