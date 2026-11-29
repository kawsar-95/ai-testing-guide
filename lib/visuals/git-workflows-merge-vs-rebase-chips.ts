import type { Chip } from "./chips.ts";
import { bisectTests, commitsBefore, mergeLog, normalizeRange, rebaseLog, sceneFor } from "./git-workflows-merge-vs-rebase.ts";

/** The live numbers of each step. `live` is the slider: how many commits are in the bad range (2 to 64). */
export function gitWorkflowsMergeVsRebaseChips(step: number, live: unknown): readonly Chip[] {
  const n = normalizeRange(live);
  const scene = sceneFor(step);
  const chips: Chip[] = [];
  if (scene.bisect) {
    chips.push({ label: { en: "Commits in range", bn: "রেঞ্জে কমিট" }, value: `${n}`, icon: "server" });
  } else if (scene.rebased) {
    chips.push({ label: { en: "Merge log", bn: "মার্জ লগ" }, value: `${mergeLog()}`, icon: "server" });
    chips.push({ label: { en: "Rebase log", bn: "রিবেস লগ" }, value: `${rebaseLog()}`, icon: "download" });
  } else if (scene.merged) {
    chips.push({ label: { en: "Merge log", bn: "মার্জ লগ" }, value: `${mergeLog()}`, icon: "server" });
  } else {
    chips.push({ label: { en: "Commits", bn: "কমিট" }, value: `${commitsBefore()}`, icon: "server" });
  }
  chips.push({ label: { en: "Bisect tests", bn: "বাইসেক্ট টেস্ট" }, value: `${bisectTests(n)} / ${n}`, icon: "hops" });
  return chips;
}
