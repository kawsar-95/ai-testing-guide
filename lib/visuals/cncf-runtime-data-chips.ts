import type { Chip } from "./chips.ts";
import { majority, normalizeCount, quorumAt, tolerated, upAt } from "./cncf-runtime-data.ts";

/** The live numbers of each step. `live` is the mon count of the slider (1 to 9). */
export function cncfRuntimeDataChips(step: number, live: unknown): readonly Chip[] {
  const n = normalizeCount(live);
  const chips: Chip[] = [
    { label: { en: "Mons up", bn: "চালু mon" }, value: `${upAt(step, n)} / ${n}`, icon: "server" },
    { label: { en: "Majority", bn: "সংখ্যাগরিষ্ঠ" }, value: `${majority(n)}`, icon: "hops" },
  ];
  if (step >= 3) chips.push({ label: { en: "May fail", bn: "ব্যর্থ হতে পারে" }, value: `${tolerated(n)}`, icon: "download" });
  if (step >= 2) chips.push({ label: { en: "Quorum", bn: "কোরাম" }, value: quorumAt(step, n) ? "✓" : "✗", icon: "globe" });
  return chips;
}
