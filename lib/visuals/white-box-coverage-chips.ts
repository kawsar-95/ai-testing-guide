import type { Chip } from "./chips.ts";
import { coveragePct, executableCount, executedCount, missedCount, programFor, testsFor } from "./white-box-coverage.ts";

/** The live numbers of each step. `live` is the tests-run slider ({ step, tests }); it counts only at the step where it was set. */
export function whiteBoxCoverageChips(step: number, live: unknown): readonly Chip[] {
  const program = programFor(step);
  const n = testsFor(step, live);
  return [
    { label: { en: "Coverage", bn: "কভারেজ" }, value: `${coveragePct(program, n)}%` },
    { label: { en: "Statements run", bn: "চালানো স্টেটমেন্ট" }, value: `${executedCount(program, n)} / ${executableCount(program)}` },
    { label: { en: "Tests used", bn: "ব্যবহৃত টেস্ট" }, value: `${n}` },
    { label: { en: "Missed", bn: "বাদ পড়া" }, value: `${missedCount(program, n)}` },
  ];
}
