import type { Chip } from "./chips.ts";
import { A, M, B_STEP, bFor, estimate, estimatesGiven, fmt, rangeHigh, rangeLow, sd } from "./fundamentals-planning.ts";

/** The live numbers of each step. `live` is the worst case b in days (the slider); it starts at the page's 8. */
export function fundamentalsPlanningChips(step: number, live: unknown): readonly Chip[] {
  const b = bFor(live);
  if (step < 4) {
    const chips: Chip[] = [{ label: { en: "Estimates", bn: "এস্টিমেট" }, value: `${estimatesGiven(step)} / 3`, icon: "download" }];
    if (step === 0) chips.push({ label: { en: "Weights a : m : b", bn: "ওজন a : m : b" }, value: "1 : 4 : 1", icon: "hops" });
    if (step === 1) chips.push({ label: { en: "a (days)", bn: "a (দিন)" }, value: `${A}`, icon: "clock" });
    if (step === 2) chips.push({ label: { en: "a / m (days)", bn: "a / m (দিন)" }, value: `${A} / ${M}`, icon: "clock" });
    if (step >= B_STEP) chips.push({ label: { en: "a / m / b (days)", bn: "a / m / b (দিন)" }, value: `${A} / ${M} / ${b}`, icon: "clock" });
    return chips;
  }
  if (step === 4) {
    return [
      { label: { en: "a / m / b (days)", bn: "a / m / b (দিন)" }, value: `${A} / ${M} / ${b}`, icon: "clock" },
      { label: { en: "E (days)", bn: "E (দিন)" }, value: fmt(estimate(b)), icon: "globe" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "E (days)", bn: "E (দিন)" }, value: fmt(estimate(b)), icon: "globe" },
    { label: { en: "SD (days)", bn: "SD (দিন)" }, value: fmt(sd(b)), icon: "ttl" },
    { label: { en: "Range (days)", bn: "সীমা (দিন)" }, value: `${fmt(rangeLow(b))} – ${fmt(rangeHigh(b))}`, icon: "hops" },
  ];
  if (step >= 6) chips.unshift({ label: { en: "b (days)", bn: "b (দিন)" }, value: `${b}`, icon: "clock" });
  return chips;
}
