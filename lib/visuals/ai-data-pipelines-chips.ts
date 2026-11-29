import type { Chip } from "./chips.ts";
import { CHUNK_SIZE, STEP_CHUNK, STEP_TAG, chunkCount, clampOverlap, sentenceFate, taggedAt } from "./ai-data-pipelines.ts";

/** The live numbers of each step. `live` is the overlap slider (a number); the stage starts at 0. */
export function aiDataPipelinesChips(step: number, live: unknown): readonly Chip[] {
  const overlap = clampOverlap(live);
  if (step < STEP_CHUNK) {
    return [
      { label: { en: "Chunk size", bn: "চাংক সাইজ" }, value: `${CHUNK_SIZE}`, icon: "download" },
      { label: { en: "Overlap", bn: "ওভারল্যাপ" }, value: `${overlap}`, icon: "hops" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "Chunks", bn: "চাংক" }, value: `${chunkCount(overlap)}`, icon: "server" },
    { label: { en: "Overlap", bn: "ওভারল্যাপ" }, value: `${overlap}`, icon: "hops" },
    { label: { en: "Sentence pieces", bn: "বাক্যের টুকরো" }, value: `${sentenceFate(overlap).pieces}`, icon: "globe" },
  ];
  if (step >= STEP_TAG) chips.push({ label: { en: "Tagged", bn: "ট্যাগ করা" }, value: `${taggedAt(step, overlap)} / ${chunkCount(overlap)}`, icon: "ttl" });
  return chips;
}
