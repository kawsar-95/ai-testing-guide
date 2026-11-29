import type { Chip } from "./chips.ts";
import { CALLS, CHECKS, LOW_SCORES, SAMPLE, AVG7, TODAY, candidateCalls, checksDone, clampShare, costAlert, SHARE_DEFAULT } from "./capstone-pipeline.ts";

/** The live numbers of each step. `live` is the candidate share in percent (0 to 50); it starts at 5. */
export function capstonePipelineChips(step: number, live: unknown): readonly Chip[] {
  const share = clampShare(live ?? SHARE_DEFAULT);
  const gate: Chip = { label: { en: "Gate checks", bn: "গেট চেক" }, value: `${checksDone(step)} / ${CHECKS}`, icon: "hops" };
  const low: Chip = { label: { en: "Low scores", bn: "কম স্কোর" }, value: `${LOW_SCORES} / ${SAMPLE}`, icon: "globe" };
  if (step <= 3) return [gate];
  if (step === 4) return [gate, { label: { en: "Traced", bn: "ট্রেস করা" }, value: `${CALLS} calls`, icon: "server" }];
  if (step === 5) return [gate, { label: { en: "Scored", bn: "স্কোর করা" }, value: `${SAMPLE} / ${CALLS}`, icon: "server" }, low];
  if (step === 6) {
    return [gate, low, { label: { en: "Cost today", bn: "আজকের খরচ" }, value: `${TODAY} ${costAlert(TODAY, AVG7) ? ">" : "≤"} ${2 * AVG7}`, icon: "clock" }];
  }
  return [
    gate,
    low,
    { label: { en: "Candidate share", bn: "প্রার্থীর অংশ" }, value: `${share}%`, icon: "hops" },
    { label: { en: "Candidate calls", bn: "প্রার্থীর কল" }, value: `${candidateCalls(share)} / ${CALLS}`, icon: "download" },
  ];
}
