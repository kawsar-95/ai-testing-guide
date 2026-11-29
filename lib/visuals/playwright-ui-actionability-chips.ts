import type { Chip } from "./chips.ts";
import { ASSERT_TIMEOUT_S, CHECK_IDS, checksPassed, elapsedAt, matchesAt, readyOf } from "./playwright-ui-actionability.ts";

/** The live numbers of each step. `live` is the slider: seconds until the page is ready (0 to 8). */
export function playwrightUiActionabilityChips(step: number, live: unknown): readonly Chip[] {
  const ready = readyOf(live);
  const t = elapsedAt(step, ready);
  const timeValue = step >= 6 ? `${t} / ${ASSERT_TIMEOUT_S} s` : `${t} s`;
  return [
    { label: { en: "Matches", bn: "মিল" }, value: `${matchesAt(step)}`, icon: "globe" },
    { label: { en: "Checks passed", bn: "পাস করা চেক" }, value: `${checksPassed(step, ready)} / ${CHECK_IDS.length}`, icon: "hops" },
    { label: { en: "Time", bn: "সময়" }, value: timeValue, icon: "clock" },
  ];
}
