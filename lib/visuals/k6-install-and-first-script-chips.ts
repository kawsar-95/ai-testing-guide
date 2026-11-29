import type { Chip } from "./chips.ts";
import { doneIterations, fmtMs, ITERATIONS, iterationMs, reqsSent, sleepOf, totalMs } from "./k6-install-and-first-script.ts";

/** The live numbers of each step. `live` is the sleep time of the slider in seconds (starts at 1). */
export function k6InstallAndFirstScriptChips(step: number, live: unknown): readonly Chip[] {
  const sleep = sleepOf(live);
  const chips: Chip[] = [
    { label: { en: "iterations", bn: "iterations (রান)" }, value: `${doneIterations(step)} / ${ITERATIONS}`, icon: "hops" },
    { label: { en: "http_reqs", bn: "http_reqs (অনুরোধ)" }, value: `${reqsSent(step)}`, icon: "globe" },
  ];
  if (step >= 3) chips.push({ label: { en: "iteration_duration", bn: "iteration_duration (সময়)" }, value: fmtMs(iterationMs(sleep)), icon: "clock" });
  if (step >= 4) chips.push({ label: { en: "Total run", bn: "মোট রান" }, value: fmtMs(totalMs(sleep)), icon: "ttl" });
  return chips;
}
