import type { Chip } from "./chips.ts";
import { BATCH_DISCOUNT_PCT, BATCH_MAX_HOURS, HANDBOOK_TOKENS, STEP, cachedTokens, firstTextSeconds, fmtS, totalSeconds, wastedSeconds } from "./ai-latency-optimization.ts";

/** The live numbers of each step. `live` is {stream, cache, parallel} from the switches (all on at the start). */
export function aiLatencyOptimizationChips(step: number, live: unknown): readonly Chip[] {
  if (step === STEP.flagged) {
    return [
      { label: { en: "Block shown", bn: "ব্লক দেখা যায়" }, value: `${fmtS(firstTextSeconds(step, live))} s`, icon: "clock" },
      { label: { en: "Work thrown away", bn: "ফেলে দেওয়া কাজ" }, value: `${fmtS(wastedSeconds(step, live))} s`, icon: "hops" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "First text", bn: "প্রথম লেখা" }, value: `${fmtS(firstTextSeconds(step, live))} s`, icon: "clock" },
    { label: { en: "Whole answer", bn: "পুরো উত্তর" }, value: `${fmtS(totalSeconds(step, live))} s`, icon: "ttl" },
  ];
  if (step >= STEP.cache && step !== STEP.batch) {
    chips.push({ label: { en: "Cached tokens", bn: "ক্যাশ টোকেন" }, value: `${cachedTokens(step, live)} / ${HANDBOOK_TOKENS}`, icon: "server" });
  }
  if (step === STEP.batch) {
    chips.push({ label: { en: "Batch cost", bn: "ব্যাচের খরচ" }, value: `-${BATCH_DISCOUNT_PCT} %`, icon: "download" });
    chips.push({ label: { en: "Batch time", bn: "ব্যাচের সময়" }, value: `≤ ${BATCH_MAX_HOURS} h`, icon: "globe" });
  }
  return chips;
}
