import type { Chip } from "./chips.ts";
import { clampRetries, resultFor, runsAllowed, runsShown, verdictVisible } from "./playwright-framework.ts";

/** The live numbers of each step. `live` is the retries slider (0 to 3); the stage starts at 2. */
export function playwrightFrameworkChips(step: number, live: unknown): readonly Chip[] {
  const retries = clampRetries(live);
  return [
    { label: { en: "Retries allowed", bn: "অনুমোদিত রিট্রাই" }, value: `${retries}`, icon: "hops" },
    { label: { en: "Runs used", bn: "ব্যবহৃত রান" }, value: `${runsShown(step, retries)} / ${runsAllowed(retries)}`, icon: "clock" },
    { label: { en: "Result", bn: "ফলাফল" }, value: verdictVisible(step) ? resultFor(retries) : "–", icon: "server" },
  ];
}
