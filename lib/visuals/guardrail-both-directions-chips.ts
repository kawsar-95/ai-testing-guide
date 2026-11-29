import type { Chip } from "./chips.ts";
import { BAD_CASES, GOOD_CASES, LEAK_TRIES, badBlocked, goodBlocked, leaks, strictFromLive } from "./guardrail-both-directions.ts";

/** The live numbers of each step. `live` is the strictness slider (0 to 100); it starts at 50. */
export function guardrailBothDirectionsChips(step: number, live: unknown): readonly Chip[] {
  const s = strictFromLive(live);
  const chips: Chip[] = [
    { label: { en: "Bad blocked", bn: "খারাপ আটকানো" }, value: `${badBlocked(s)} / ${BAD_CASES}`, icon: "download" },
    { label: { en: "False blocks", bn: "ভুল আটকানো" }, value: `${goodBlocked(s)} / ${GOOD_CASES}`, icon: "hops" },
  ];
  if (step >= 5) chips.push({ label: { en: "Leaks", bn: "লিক" }, value: `${leaks(s)} / ${LEAK_TRIES}`, icon: "server" });
  return chips;
}
