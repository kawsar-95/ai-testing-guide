import type { Chip } from "./chips.ts";
import { MAX_TURNS, WORK_STEP, modeFor, resultGoesTo, triggerValue, turnsUsed } from "./github-actions.ts";

/** The live numbers of each step. `live` is the mode switch (true = a prompt is set, automation); the stage starts interactive. */
export function githubActionsChips(step: number, live: unknown): readonly Chip[] {
  const mode = modeFor(typeof live === "boolean" ? live : false);
  const chips: Chip[] = [
    { label: { en: "Mode", bn: "মোড" }, value: mode, icon: "server" },
    { label: { en: "Trigger", bn: "ট্রিগার" }, value: triggerValue(mode), icon: "hops" },
    { label: { en: "Result", bn: "ফলাফল" }, value: resultGoesTo(mode), icon: "download" },
  ];
  if (step >= WORK_STEP) chips.push({ label: { en: "Turns", bn: "টার্ন" }, value: `${turnsUsed(step)} / ${MAX_TURNS}`, icon: "clock" });
  return chips;
}
