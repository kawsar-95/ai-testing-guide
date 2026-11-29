import type { Chip } from "./chips.ts";
import { changedCount, matchCount, runsStarted, startUtc, triggersSeen, TRIGGER_COUNT, type Mode } from "./ai-agents-trigger.ts";

/** The live numbers of each step. `live` is the pull request toggle: "tests" or "docs" (default "tests"). */
export function aiAgentsTriggerChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "docs" ? "docs" : "tests";
  const chips: Chip[] = [
    { label: { en: "Runs started", bn: "চালু হওয়া run" }, value: `${runsStarted(step, mode)}`, icon: "hops" },
    { label: { en: "Triggers tried", bn: "দেখা trigger" }, value: `${triggersSeen(step)} / ${TRIGGER_COUNT}`, icon: "server" },
  ];
  if (step >= 2) chips.push({ label: { en: "Files in tests/", bn: "tests/-এর file" }, value: `${matchCount(mode)} / ${changedCount(mode)}`, icon: "download" });
  if (step >= 4) chips.push({ label: { en: "Start time", bn: "শুরুর সময়" }, value: `${startUtc(step)} UTC`, icon: "clock" });
  return chips;
}
