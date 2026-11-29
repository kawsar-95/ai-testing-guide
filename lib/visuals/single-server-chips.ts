import type { Chip } from "./chips.ts";
import { PART_IDS, cpuPct, featuresUp, loginMs, visitorsFor, DOWNLOAD_STEP, isDown } from "./single-server.ts";

/** The live numbers of each step. `live` is the visitors slider (a number); before it moves, the step's example. */
export function singleServerChips(step: number, live: unknown): readonly Chip[] {
  const v = visitorsFor(step, live);
  const chips: Chip[] = [
    { label: { en: "Visitors", bn: "ভিজিটর" }, value: `${v}`, icon: "globe" },
    { label: { en: "CPU", bn: "সিপিইউ (CPU)" }, value: `${cpuPct(v)} %`, icon: "server" },
    { label: { en: "Features up", bn: "চালু ফিচার" }, value: `${featuresUp(step, v)} / ${PART_IDS.length}`, icon: "hops" },
  ];
  if (step >= DOWNLOAD_STEP) {
    chips.push({ label: { en: "Login", bn: "লগইন" }, value: isDown(step, v) ? "—" : `${loginMs(step, v)} ms`, icon: "clock" });
  }
  return chips;
}
