import type { Chip } from "./chips.ts";
import { DEPTH, LIMIT, clampN, failedAt, mainTokens, readTokens, runningAt, STEP } from "./extend-subagents.ts";

/** The live numbers of each step. `live` is the slider value: how many subagents are asked for. */
export function extendSubagentsChips(step: number, live: unknown): readonly Chip[] {
  const n = clampN(live);
  const chips: Chip[] = [
    { label: { en: "Running", bn: "চলছে" }, value: `${runningAt(step, n)} / ${LIMIT}`, icon: "server" },
    { label: { en: "Main context (tokens)", bn: "মূল কনটেক্সট (টোকেন)" }, value: `${mainTokens(step, n)}`, icon: "download" },
  ];
  if (step >= STEP.own) chips.push({ label: { en: "Their reads (tokens)", bn: "ওদের পড়া (টোকেন)" }, value: `${readTokens(step, n)}`, icon: "globe" });
  if (step === STEP.depth) chips.push({ label: { en: "Depth", bn: "গভীরতা" }, value: `${DEPTH}`, icon: "hops" });
  if (step >= STEP.limit) chips.push({ label: { en: "Failed", bn: "ব্যর্থ" }, value: `${failedAt(step, n)}`, icon: "clock" });
  return chips;
}
