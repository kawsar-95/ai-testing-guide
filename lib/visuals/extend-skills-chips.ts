import type { Chip } from "./chips.ts";
import { ALLOWED_TOOLS, SKILLS, contextLines, descriptionCount, preApproved } from "./extend-skills.ts";

/** The live numbers of each step. `live` is the switch disable-model-invocation (true = on); it starts off. */
export function extendSkillsChips(step: number, live: unknown): readonly Chip[] {
  const hidden = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Descriptions", bn: "বিবরণ" }, value: `${descriptionCount(hidden)} / ${SKILLS.length}`, icon: "server" },
    { label: { en: "Context lines", bn: "কনটেক্সট লাইন" }, value: `${contextLines(step, hidden)}`, icon: "download" },
  ];
  if (step >= 4) chips.push({ label: { en: "Pre-approved tools", bn: "আগে-অনুমোদিত টুল" }, value: `${preApproved(step)} / ${ALLOWED_TOOLS.length}`, icon: "hops" });
  return chips;
}
