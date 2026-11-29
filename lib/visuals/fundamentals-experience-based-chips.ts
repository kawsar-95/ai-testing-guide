import type { Chip } from "./chips.ts";
import { clampBox, cyclesDone, cyclesTotal, minutesLeft, notesTaken } from "./fundamentals-experience-based.ts";

/** The live numbers of each step. `live` is the time box in minutes (the slider); the stage starts at 60. */
export function fundamentalsExperienceBasedChips(step: number, live: unknown): readonly Chip[] {
  const box = clampBox(live);
  const chips: Chip[] = [
    { label: { en: "Time left", bn: "বাকি সময়" }, value: `${minutesLeft(step, box)} / ${box} min`, icon: "clock" },
    { label: { en: "Cycles", bn: "চক্র" }, value: `${cyclesDone(step, box)} / ${cyclesTotal(box)}`, icon: "hops" },
  ];
  if (step >= 3) chips.push({ label: { en: "Notes", bn: "নোট" }, value: `${notesTaken(step, box)}`, icon: "download" });
  return chips;
}
