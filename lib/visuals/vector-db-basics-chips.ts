import type { Chip } from "./chips.ts";
import { POINT_IDS, STEP, filterOn, metricsShown, ranking, rankOf, scaleFrom, candidates, type Metric } from "./vector-db-basics.ts";

const NAME: Record<Metric, { en: string; bn: string }> = {
  cosine: { en: "cosine", bn: "কোসাইন" },
  dot: { en: "dot", bn: "ডট" },
  euclidean: { en: "euclid", bn: "ইউক্লিড" },
};

/** The live numbers of each step. `live` is the length factor of vector B (the slider); the stage starts at 1. */
export function vectorDbBasicsChips(step: number, live: unknown): readonly Chip[] {
  const scale = scaleFrom(live);
  const filtered = filterOn(step);
  const chips: Chip[] = [];
  if (step < STEP.cosine) {
    chips.push({ label: { en: "Chunks stored", bn: "জমা চাঙ্ক" }, value: `${POINT_IDS.length}`, icon: "server" });
  }
  chips.push({ label: { en: "B length", bn: "B-এর দৈর্ঘ্য" }, value: `${scale}×`, icon: "download" });
  const shown = (["cosine", "dot", "euclidean"] as const).slice(0, metricsShown(step));
  for (const m of shown) {
    if (step >= STEP.model) {
      chips.push({ label: { en: `${NAME[m].en} top-1`, bn: `${NAME[m].bn} শীর্ষ` }, value: `${ranking(m, scale, filtered)[0]}`, icon: "hops" });
    } else {
      chips.push({ label: { en: `B · ${NAME[m].en}`, bn: `B · ${NAME[m].bn}` }, value: `${rankOf("B", m, scale, filtered)} / ${candidates(filtered).length}`, icon: "hops" });
    }
  }
  return chips;
}
