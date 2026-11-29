import type { Chip } from "./chips.ts";
import { DUE_MIN, LAST_STEP, clock, delayMin, firesSoFar, parseLive } from "./prospective-memory.ts";

/** The live numbers of each step. `live` is { busy, closed } from the stage controls. */
export function prospectiveMemoryChips(step: number, live: unknown): readonly Chip[] {
  const l = parseLive(live);
  const delay = delayMin(step, l);
  return [
    { label: { en: "Delay", bn: "দেরি" }, value: delay === null ? "—" : `${delay} min`, icon: "clock" },
    { label: { en: "Fires", bn: "চলেছে" }, value: `${firesSoFar(step, l)} / 1`, icon: "download" },
    step >= LAST_STEP
      ? { label: { en: "Cue", bn: "কিউ" }, value: "build = red", icon: "globe" }
      : { label: { en: "Due", bn: "নির্ধারিত" }, value: step >= 1 ? clock(DUE_MIN) : "—", icon: "ttl" },
  ];
}
