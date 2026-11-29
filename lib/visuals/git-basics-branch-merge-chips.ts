import type { Chip } from "./chips.ts";
import { aheadOfMain, behindOrigin, caseFromLive, parentsOfMainTip, unmergedFiles } from "./git-basics-branch-merge.ts";

/** The live numbers of each step. `live` is the case control; the stage starts with "main moved". */
export function gitBasicsBranchMergeChips(step: number, live: unknown): readonly Chip[] {
  const c = caseFromLive(live);
  const chips: Chip[] = [{ label: { en: "Parents of main tip", bn: "main-এর মাথার parent" }, value: `${parentsOfMainTip(step, c)}`, icon: "hops" }];
  if (step >= 1) chips.push({ label: { en: "Branch ahead", bn: "branch এগিয়ে" }, value: `${aheadOfMain(step, c)}`, icon: "globe" });
  if (step >= 4) chips.push({ label: { en: "Unmerged files", bn: "মার্জ না হওয়া ফাইল" }, value: `${unmergedFiles(step, c)}`, icon: "server" });
  if (step >= 7) chips.push({ label: { en: "Behind origin", bn: "origin-এর পিছনে" }, value: `${behindOrigin(step)}`, icon: "download" });
  return chips;
}
