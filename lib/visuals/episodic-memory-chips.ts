import type { Chip } from "./chips.ts";
import { bestScore, clampDays, DEFAULT_DAYS, K, PROMPT_STEP, promptIds, SCORE_STEP, savedCount } from "./episodic-memory.ts";

/** The live numbers of each step. `live` is the slider: the age in days of the Monday episodes. */
export function episodicMemoryChips(step: number, live: unknown): readonly Chip[] {
  const days = typeof live === "number" ? clampDays(live) : DEFAULT_DAYS;
  const chips: Chip[] = [{ label: { en: "Episodes in log", bn: "লগে এপিসোড" }, value: `${savedCount(step)}`, icon: "server" }];
  chips.push({ label: { en: "Monday age", bn: "সোমবারের বয়স" }, value: `${days} d`, icon: "clock" });
  if (step >= SCORE_STEP) chips.push({ label: { en: "Best score", bn: "সেরা স্কোর" }, value: bestScore(step, days).toFixed(2), icon: "ttl" });
  if (step >= PROMPT_STEP) chips.push({ label: { en: "In prompt", bn: "প্রম্পটে" }, value: `${promptIds(step, days).length} / ${K}`, icon: "download" });
  return chips;
}
