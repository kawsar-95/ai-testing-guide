import type { Chip } from "./chips.ts";
import { clampSize, costUsd, effortFor, formatPrice, formatTokens, formatUsd, PRICE, tokensFor, WINDOW_TOKENS } from "./models-cost-effort.ts";

/** The live numbers of each step. `live` is the task-size index of the slider (0 to 5). */
export function modelsCostEffortChips(step: number, live: unknown): readonly Chip[] {
  if (step < 2) {
    return [
      { label: { en: "Window", bn: "উইন্ডো" }, value: `${formatTokens(WINDOW_TOKENS)} tok`, icon: "globe" },
      { label: { en: "Sonnet / MTok", bn: "Sonnet দাম / MTok" }, value: formatPrice(PRICE.sonnet), icon: "server" },
    ];
  }
  const size = clampSize(live);
  const effort = effortFor(step);
  const chips: Chip[] = [
    { label: { en: "Task", bn: "কাজ" }, value: `${formatTokens(tokensFor(size).total)} tok`, icon: "download" },
    { label: { en: "Sonnet cost", bn: "Sonnet খরচ" }, value: formatUsd(costUsd("sonnet", size, effort)), icon: "server" },
    { label: { en: "Fable cost", bn: "Fable খরচ" }, value: formatUsd(costUsd("fable", size, effort)), icon: "server" },
  ];
  if (step >= 5) chips.push({ label: { en: "Effort", bn: "এফোর্ট" }, value: effort, icon: "clock" });
  return chips;
}
