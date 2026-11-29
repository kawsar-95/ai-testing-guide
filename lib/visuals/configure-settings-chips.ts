import type { Chip } from "./chips.ts";
import { ALLOW_STEP, LEVEL_COUNT, levelsSetting, allowTotal, toEnabled, winner } from "./configure-settings.ts";

/** The live numbers of each step. `live` is the record of the five toggles (true = level on); the stage starts with all on. */
export function configureSettingsChips(step: number, live: unknown): readonly Chip[] {
  const on = toEnabled(live);
  const won = winner(step, on);
  const chips: Chip[] = [
    { label: { en: "Model in use", bn: "ব্যবহৃত মডেল" }, value: won.value ?? "unset", icon: "server" },
    { label: { en: "Levels setting model", bn: "মডেল সেট করা লেভেল" }, value: `${levelsSetting(step, on).length} / ${LEVEL_COUNT}`, icon: "hops" },
  ];
  if (step >= ALLOW_STEP) chips.push({ label: { en: "Allow rules merged", bn: "মার্জ হওয়া allow রুল" }, value: `${allowTotal(step, on)}`, icon: "download" });
  return chips;
}
