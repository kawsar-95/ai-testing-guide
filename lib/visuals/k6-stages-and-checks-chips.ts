import type { Chip } from "./chips.ts";
import { checksAt, formatNumber, iterationsAt, passPercent, stagesFor, timeFor, vusAt } from "./k6-stages-and-checks.ts";

/** The live numbers of each step. `live` is the slider time in seconds; with none, the step's own time. */
export function k6StagesAndChecksChips(step: number, live: unknown): readonly Chip[] {
  const stages = stagesFor(step);
  const t = timeFor(step, live);
  const chips: Chip[] = [
    { label: { en: "VUs", bn: "VU সংখ্যা" }, value: `${Math.round(vusAt(stages, t))}`, icon: "server" },
    { label: { en: "Iterations", bn: "ইটারেশন" }, value: formatNumber(iterationsAt(stages, t)), icon: "hops" },
  ];
  if (step >= 4) chips.push({ label: { en: "Checks", bn: "চেক" }, value: formatNumber(checksAt(stages, t)), icon: "download" });
  if (step >= 5) chips.push({ label: { en: "Pass rate", bn: "সফলতার হার" }, value: `${passPercent(step)} %`, icon: "globe" });
  return chips;
}
