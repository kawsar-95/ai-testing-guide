import type { Chip } from "./chips.ts";
import { THRESHOLD, falseCount, firedSoFar, fmt, latestScore, readLive } from "./observability-canary.ts";

/** The live numbers of each step. `live` is { window, update }: the window slider and the silent-update switch. */
export function observabilityCanaryChips(step: number, live: unknown): readonly Chip[] {
  const l = readLive(live);
  const chips: Chip[] = [];
  const score = latestScore(step, l);
  if (step >= 2 && score !== null) chips.push({ label: { en: "Canary score", bn: "ক্যানারি স্কোর" }, value: fmt(score), icon: "globe" });
  if (step >= 3) chips.push({ label: { en: "Threshold", bn: "সীমা" }, value: fmt(THRESHOLD), icon: "ttl" });
  chips.push({ label: { en: "Window", bn: "উইন্ডো" }, value: `${l.window} h`, icon: "clock" });
  chips.push({ label: { en: "Alerts / false", bn: "অ্যালার্ট / ভুল" }, value: `${firedSoFar(step, l).length} / ${falseCount(step, l)}`, icon: "hops" });
  return chips;
}
