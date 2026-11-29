import type { Chip } from "./chips.ts";
import { couplings, hops, latencyMs, type Mode } from "./n-tier.ts";

/** The live numbers. `live` is the model switch ("strict" or "relaxed"); the stage starts strict. */
export function nTierChips(step: number, live: unknown): readonly Chip[] {
  const mode: Mode = live === "relaxed" ? "relaxed" : "strict";
  const chips: Chip[] = [
    { label: { en: "Hops", bn: "হপ" }, value: `${hops(mode)}`, icon: "hops" },
    { label: { en: "Latency", bn: "ল্যাটেন্সি" }, value: `${latencyMs(mode)} ms`, icon: "clock" },
  ];
  if (step >= 4) chips.push({ label: { en: "Couplings", bn: "কাপলিং" }, value: `${couplings(mode)}`, icon: "server" });
  return chips;
}
