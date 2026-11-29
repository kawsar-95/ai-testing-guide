import type { Chip } from "./chips.ts";
import { ENFORCED_BY_CLAUDE_MD, MEMORY_STEP, RULE_STEP, filesInContext, memoryAtStep, subfolderFiles } from "./configure-claude-md.ts";

/** The live numbers of each step. `live` is the switch "Claude edits a file in tests/e2e/" (true = yes); it starts on. */
export function configureClaudeMdChips(step: number, live: unknown): readonly Chip[] {
  const touched = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Files in context", bn: "কনটেক্সটে ফাইল" }, value: `${filesInContext(step, touched)}`, icon: "download" },
    { label: { en: "Subfolder files", bn: "সাবফোল্ডার ফাইল" }, value: `${subfolderFiles(step, touched)}`, icon: "globe" },
  ];
  if (step >= MEMORY_STEP) chips.push({ label: { en: "MEMORY.md lines", bn: "MEMORY.md লাইন" }, value: `${memoryAtStep(step)}`, icon: "clock" });
  if (step >= RULE_STEP) chips.push({ label: { en: "Enforced rules", bn: "বাধ্যতামূলক নিয়ম" }, value: `${ENFORCED_BY_CLAUDE_MD}`, icon: "server" });
  return chips;
}
