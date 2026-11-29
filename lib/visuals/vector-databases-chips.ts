import type { Chip } from "./chips.ts";
import { DIM, LIMIT, clampEf, recallPct, rowsReturned, sceneFor, timeMs } from "./vector-databases.ts";

/** The live numbers of each step. `live` is the ef_search slider (10 to 400); the stage starts at 40. */
export function vectorDatabasesChips(step: number, live: unknown): readonly Chip[] {
  const ef = clampEf(live);
  const scene = sceneFor(step);
  if (!scene.showBars) {
    const chips: Chip[] = [{ label: { en: "Dimension", bn: "ডাইমেনশন" }, value: `${DIM}`, icon: "download" }];
    if (scene.showNearest) chips.push({ label: { en: "Rows wanted", bn: "চাওয়া সারি" }, value: `${LIMIT}`, icon: "server" });
    return chips;
  }
  if (!scene.approximate) {
    return [
      { label: { en: "Recall", bn: "রিকল (recall)" }, value: `${recallPct(ef, true)}%`, icon: "globe" },
      { label: { en: "Query time", bn: "কুয়েরির সময়" }, value: `${timeMs(ef, true)} ms`, icon: "clock" },
    ];
  }
  const chips: Chip[] = [{ label: { en: "ef_search", bn: "ef_search (প্রস্থ)" }, value: `${ef}`, icon: "hops" }];
  if (scene.filtered) chips.push({ label: { en: "Rows returned", bn: "ফেরত সারি" }, value: `${rowsReturned(ef, scene.iterative)} / ${LIMIT}`, icon: "server" });
  chips.push({ label: { en: "Recall", bn: "রিকল (recall)" }, value: `${recallPct(ef)}%`, icon: "globe" });
  chips.push({ label: { en: "Query time", bn: "কুয়েরির সময়" }, value: `${timeMs(ef)} ms`, icon: "clock" });
  return chips;
}
