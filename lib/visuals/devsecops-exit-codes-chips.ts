import type { Chip } from "./chips.ts";
import { TOOLS, TOTAL_COMMITS, commitsScanned, failingTools, gate } from "./devsecops-exit-codes.ts";

/** The live numbers of each step. `live` is the strict-flags switch (true = strict); the stage starts with default flags. */
export function devsecopsExitCodesChips(step: number, live: unknown): readonly Chip[] {
  const strict = typeof live === "boolean" ? live : false;
  const g = gate(step, strict);
  const chips: Chip[] = [
    { label: { en: "Job", bn: "জব" }, value: g === "waiting" ? "—" : g === "pass" ? "✓" : "✗", icon: "server" },
    { label: { en: "Failing scanners", bn: "ব্যর্থ স্ক্যানার" }, value: `${failingTools(step, strict).length} / ${TOOLS.length}`, icon: "hops" },
  ];
  if (step >= 3) chips.push({ label: { en: "Commits scanned", bn: "স্ক্যান করা commit" }, value: `${commitsScanned(step)} / ${TOTAL_COMMITS}`, icon: "download" });
  return chips;
}
