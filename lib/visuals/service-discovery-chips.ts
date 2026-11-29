import type { Chip } from "./chips.ts";
import { INTERVAL_DEFAULT, POOL_SIZE, aliveCount, clampInterval, deadCallsSoFar, poolSize } from "./service-discovery.ts";

/** The live numbers of each step. `live` is the check interval in seconds (slider); the stage starts at 10 s. */
export function serviceDiscoveryChips(step: number, live: unknown): readonly Chip[] {
  const interval = live === undefined ? INTERVAL_DEFAULT : clampInterval(live);
  const chips: Chip[] = [
    { label: { en: "In the pool", bn: "পুলে আছে" }, value: `${poolSize(step)} / ${POOL_SIZE}`, icon: "server" },
    { label: { en: "Really alive", bn: "সত্যিই চালু" }, value: `${aliveCount(step)} / ${POOL_SIZE}`, icon: "globe" },
    { label: { en: "Check every", bn: "চেক প্রতি" }, value: `${interval} s`, icon: "clock" },
  ];
  if (step >= 4) chips.push({ label: { en: "Wrong calls", bn: "ভুল কল" }, value: `${deadCallsSoFar(step, interval)}`, icon: "hops" });
  return chips;
}
