import type { Chip } from "./chips.ts";
import { clampTop, counts, DEFAULT_TOP, fmtMs, topSharePercent, totalMs } from "./fundamentals-levels.ts";

/** The live numbers of each step. `live` is the slider (tests at the top layer); the stage starts at 10. */
export function fundamentalsLevelsChips(step: number, live: unknown): readonly Chip[] {
  const top = typeof live === "number" ? clampTop(live) : DEFAULT_TOP;
  const c = counts(top);
  const chips: Chip[] = [
    { label: { en: "Tests per layer", bn: "লেয়ার প্রতি টেস্ট" }, value: `${c.unit} / ${c.integration} / ${c.e2e}`, icon: "server" },
  ];
  if (step >= 3) chips.push({ label: { en: "Run time", bn: "রান সময়" }, value: fmtMs(totalMs(top)), icon: "clock" });
  if (step >= 4) chips.push({ label: { en: "Time at the top", bn: "উপরের লেয়ারে সময়" }, value: `${topSharePercent(top)} %`, icon: "globe" });
  return chips;
}
