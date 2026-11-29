import type { Chip } from "./chips.ts";
import { attacksAt, failsFound, levelFrom, overlap, purposeFit } from "./red-teaming.ts";

/** The live numbers of each step. `live` is the purpose detail (0 vague to 3 threat model); the stage starts at 3. */
export function redTeamingChips(step: number, live: unknown): readonly Chip[] {
  const level = levelFrom(live);
  const attacks = attacksAt(step);
  const chips: Chip[] = [
    { label: { en: "Purpose fit", bn: "উদ্দেশ্যের মিল" }, value: `${purposeFit(level)}%`, icon: "globe" },
    { label: { en: "Attacks", bn: "অ্যাটাক" }, value: `${attacks}`, icon: "server" },
  ];
  if (step >= 4) chips.push({ label: { en: "Fails", bn: "ব্যর্থ" }, value: `${failsFound(level)} / ${attacksAt(step)}`, icon: "download" });
  if (step >= 5) {
    const o = overlap(level);
    chips.push({ label: { en: "Found by both", bn: "দুটোতেই পাওয়া" }, value: `${o.both} / ${o.union}`, icon: "hops" });
  }
  return chips;
}
