import type { Chip } from "./chips.ts";
import { clampThreshold, detectSeconds, failuresInRow, memory, restarts } from "./k8s-probes-and-limits.ts";

/** The live numbers of each step. `live` is the failureThreshold slider (1 to 6); the stage starts at 3. */
export function k8sProbesAndLimitsChips(step: number, live: unknown): readonly Chip[] {
  const threshold = clampThreshold(live);
  const chips: Chip[] = [
    { label: { en: "Failures in a row", bn: "পরপর ব্যর্থতা" }, value: `${failuresInRow(step, threshold)} / ${threshold}`, icon: "hops" },
    { label: { en: "Detect time", bn: "শনাক্ত করার সময়" }, value: `${detectSeconds(threshold)} s`, icon: "clock" },
    { label: { en: "Restarts", bn: "রিস্টার্ট" }, value: `${restarts(step)}`, icon: "server" },
  ];
  if (step >= 5) {
    const { wants } = memory(step);
    chips.push({ label: { en: "Memory", bn: "মেমরি" }, value: `${wants} MiB`, icon: "download" });
  }
  return chips;
}
