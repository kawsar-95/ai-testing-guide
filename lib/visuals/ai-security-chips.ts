import type { Chip } from "./chips.ts";
import { fixCount, mailLeaked, openGates, parseFixes, FIX_STEP, GATES } from "./ai-security.ts";

/** The live numbers of each step. `live` is the three switches ({functionality, permissions, autonomy}). */
export function aiSecurityChips(step: number, live: unknown): readonly Chip[] {
  const fixes = parseFixes(live);
  const chips: Chip[] = [{ label: { en: "Open gates", bn: "খোলা গেট" }, value: `${openGates(step, fixes)} / ${GATES.length}`, icon: "hops" }];
  if (step >= FIX_STEP) chips.push({ label: { en: "Fixes on", bn: "চালু ফিক্স" }, value: `${fixCount(fixes)} / ${GATES.length}`, icon: "server" });
  if (step >= 1) chips.push({ label: { en: "Mail leaked", bn: "ফাঁস হওয়া মেইল" }, value: `${mailLeaked(step, fixes)}`, icon: "download" });
  return chips;
}
