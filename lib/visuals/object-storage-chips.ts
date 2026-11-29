import type { Chip } from "./chips.ts";
import { REQUESTS, SERVERS, linkLeft, okLoads, parseMode, serversWithFile, showPercent } from "./object-storage.ts";

/** The live numbers of each step. `live` is the storage switch ("local" or "bucket"); the stage starts on "local". */
export function objectStorageChips(step: number, live: unknown): readonly Chip[] {
  const mode = parseMode(live);
  const chips: Chip[] = [
    { label: { en: "Servers with the file", bn: "ফাইল আছে যে সার্ভারে" }, value: `${serversWithFile(step, mode)} / ${SERVERS}`, icon: "server" },
    {
      label: { en: "Page loads that show it", bn: "যত লোডে ছবি আসে" },
      value: step >= 5 ? `${okLoads(mode)} / ${REQUESTS}` : step >= 4 ? `${showPercent(mode)}%` : "—",
      icon: "globe",
    },
  ];
  if (step >= 5) chips.push({ label: { en: "Share that works", bn: "কাজ করার ভাগ" }, value: `${showPercent(mode)}%`, icon: "hops" });
  if (step >= 6 && mode === "bucket") chips.push({ label: { en: "Link life left", bn: "লিঙ্কের বাকি সময়" }, value: `${linkLeft(step)} s`, icon: "ttl" });
  return chips;
}
