import type { Chip } from "./chips.ts";
import { KEEP_MAX, STEP_BAD, STEP_MENU, STEP_RESTORED, checkpointsKept, editsSoFar, editsUndone, normalizePick, untrackedSoFar } from "./harness-checkpointing.ts";

/** The live numbers of each step. `live` is the rewind point (checkpoint 1 to 5, example); the stage starts on 5. */
export function harnessCheckpointingChips(step: number, live: unknown): readonly Chip[] {
  const pick = normalizePick(live);
  const chips: Chip[] = [{ label: { en: "Checkpoints", bn: "চেকপয়েন্ট" }, value: `${checkpointsKept(step)} / ${KEEP_MAX}`, icon: "download" }];
  if (step >= STEP_RESTORED) chips.push({ label: { en: "Edits undone", bn: "ফেরানো এডিট" }, value: `${editsUndone(pick)}`, icon: "clock" });
  else if (step >= STEP_MENU) chips.push({ label: { en: "Rewind to", bn: "ফেরার বিন্দু" }, value: `${pick}`, icon: "hops" });
  else chips.push({ label: { en: "Tracked edits", bn: "ট্র্যাক করা এডিট" }, value: `${editsSoFar(step)}`, icon: "clock" });
  if (step >= STEP_BAD) chips.push({ label: { en: "Not undone", bn: "ফেরে না" }, value: `${untrackedSoFar(step)}`, icon: "globe" });
  return chips;
}
