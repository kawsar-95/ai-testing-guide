import type { Chip } from "./chips.ts";
import { CHUNKS, FIRST_FRAME_TARGET_MS, PART_MB, partsDone, partsResent, pickRung, RUNGS, speedFor } from "./youtube.ts";

/** The live numbers of each step. `live` is the viewer's network speed in Mbps (a number) or nothing. */
export function youtubeChips(step: number, live: unknown): readonly Chip[] {
  if (step >= 5 && step <= 6) {
    const speed = speedFor(step, live);
    return [
      { label: { en: "Quality", bn: "মান" }, value: pickRung(speed).name, icon: "globe" },
      { label: { en: "Network", bn: "নেটওয়ার্ক" }, value: `${speed} Mbps`, icon: "download" },
      { label: { en: "First frame", bn: "প্রথম ফ্রেম" }, value: `< ${FIRST_FRAME_TARGET_MS} ms`, icon: "clock" },
    ];
  }
  const parts: Chip = { label: { en: "Parts sent", bn: "পাঠানো অংশ" }, value: `${partsDone(step)} / ${CHUNKS}`, icon: "download" };
  if (step === 2) return [parts, { label: { en: "Sent again", bn: "আবার পাঠানো" }, value: "1", icon: "hops" }];
  if (step === 3 || step === 4) {
    return [
      parts,
      { label: { en: "Sent again", bn: "আবার পাঠানো" }, value: `${partsResent(step)}`, icon: "hops" },
      { label: { en: "Versions", bn: "সংস্করণ" }, value: `${RUNGS.length}`, icon: "server" },
    ];
  }
  return [parts, { label: { en: "Part size", bn: "অংশের আকার" }, value: `${PART_MB} MB`, icon: "server" }];
}
