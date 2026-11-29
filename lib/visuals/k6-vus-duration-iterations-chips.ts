import type { Chip } from "./chips.ts";
import { DURATION_S, SLEEP_FROM_STEP, fmtInt, fmtSleep, fmtTime, finishSeconds, iterationSeconds, iterationsAt, requestMsAt, sleepAt, vusAt } from "./k6-vus-duration-iterations.ts";

/** The live numbers of each step. `live` is the sleep slider in seconds (default 1). */
export function k6VusDurationIterationsChips(step: number, live: unknown): readonly Chip[] {
  const chips: Chip[] = [
    { label: { en: "VUs", bn: "ভিইউ (VUs)" }, value: `${vusAt(step)}`, icon: "server" },
  ];
  if (step >= SLEEP_FROM_STEP) {
    const sleep = sleepAt(step, live);
    chips.push({ label: { en: "Sleep", bn: "বিরতি (sleep)" }, value: fmtSleep(sleep), icon: "clock" });
    chips.push({ label: { en: "Iteration time", bn: "ইটারেশনের সময়" }, value: fmtTime(iterationSeconds(requestMsAt(step), sleep)), icon: "ttl" });
  } else if (step === 3) {
    chips.push({ label: { en: "Time to finish", bn: "শেষ হতে সময়" }, value: fmtTime(finishSeconds()), icon: "clock" });
  } else if (step === 2) {
    chips.push({ label: { en: "Duration", bn: "সময় (duration)" }, value: `${DURATION_S} s`, icon: "clock" });
  }
  chips.push({ label: { en: "Iterations", bn: "ইটারেশন" }, value: fmtInt(iterationsAt(step, live)), icon: "download" });
  return chips;
}
