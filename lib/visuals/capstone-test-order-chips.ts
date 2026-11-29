import type { Chip } from "./chips.ts";
import { fullRunSeconds, foundAtSeconds, isBroken, LAYERS, SUITES, suitesRun, wastedSeconds, type Mode } from "./capstone-test-order.ts";

/** The live numbers of each step. `live` is the order switch ("cost" or "slow"); the stage starts in cost order. */
export function capstoneTestOrderChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "slow" ? "slow" : "cost";
  if (!isBroken(step)) {
    const chips: Chip[] = [
      { label: { en: "Suites", bn: "সুইট" }, value: `${SUITES.length}`, icon: "server" },
      { label: { en: "Layers", bn: "স্তর" }, value: `${LAYERS.length}`, icon: "globe" },
    ];
    if (step >= 1) chips.push({ label: { en: "Full run", bn: "পুরো রান" }, value: `${fullRunSeconds()} s`, icon: "clock" });
    return chips;
  }
  return [
    { label: { en: "Break found at", bn: "ভাঙা ধরা পড়ে" }, value: `${foundAtSeconds(mode)} s`, icon: "clock" },
    { label: { en: "Suites run", bn: "চলা সুইট" }, value: `${suitesRun(mode)} / ${SUITES.length}`, icon: "hops" },
    { label: { en: "Time wasted", bn: "নষ্ট সময়" }, value: `${wastedSeconds(mode)} s`, icon: "ttl" },
  ];
}
