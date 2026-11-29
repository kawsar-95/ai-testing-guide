import type { Chip } from "./chips.ts";
import { INPUT_TOKENS, MAX_TOKENS, STEP_CUT, STEP_JOIN, STEP_SCORES, STEP_ZERO, effectiveTenths, generated, stopReason, topShare, topWinsOf10 } from "./tokens-temperature-loop.ts";

/** The live numbers of each step. `live` is the temperature in tenths (0 to 15) from the slider. */
export function tokensTemperatureLoopChips(step: number, live: unknown): readonly Chip[] {
  const tenths = effectiveTenths(step, live);
  if (step < STEP_SCORES) {
    return [
      { label: { en: "Input tokens", bn: "ইনপুট টোকেন" }, value: `${INPUT_TOKENS}`, icon: "download" },
      { label: { en: "max_tokens (example)", bn: "max_tokens (উদাহরণ)" }, value: `${MAX_TOKENS}`, icon: "clock" },
    ];
  }
  const chips: Chip[] = [{ label: { en: "Top token share", bn: "সেরা টোকেনের ভাগ" }, value: `${topShare(tenths)}%`, icon: "globe" }];
  if (step < STEP_ZERO) chips.push({ label: { en: "Input tokens", bn: "ইনপুট টোকেন" }, value: `${INPUT_TOKENS}`, icon: "download" });
  if (step >= STEP_ZERO) {
    chips.push({ label: { en: "Top token wins, of 10", bn: "10 বারে সেরা টোকেন জেতে" }, value: `${topWinsOf10(tenths)} / 10`, icon: "hops" });
  }
  if (step >= STEP_JOIN) {
    chips.push({ label: { en: "Output tokens", bn: "আউটপুট টোকেন" }, value: `${generated(step, tenths).length} / ${MAX_TOKENS}`, icon: "download" });
  }
  if (step >= STEP_CUT) {
    chips.push({ label: { en: "stop_reason", bn: "থামার কারণ (stop_reason)" }, value: stopReason(step), icon: "clock" });
  }
  return chips;
}
