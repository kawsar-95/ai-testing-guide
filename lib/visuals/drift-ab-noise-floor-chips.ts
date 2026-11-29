import type { Chip } from "./chips.ts";
import {
  BUCKETS,
  REFUSAL_CANDIDATE,
  REFUSAL_CONTROL,
  CATEGORIES,
  TRAFFIC_PERCENT,
  fmtFloor,
  fmtN,
  gap,
  isReal,
  noiseFloor,
  trafficAt,
} from "./drift-ab-noise-floor.ts";

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** The live numbers of each step. `live` is the traffic slider index (0 to 5); the step sets it when untouched. */
export function driftAbNoiseFloorChips(step: number, live: unknown): readonly Chip[] {
  const n = trafficAt(step, live);
  const verdict = `${gap().toFixed(2)} ${isReal(n) ? ">" : "<"} ${noiseFloor(n).toFixed(4)}`;
  const share: Chip = { label: { en: "Candidate share", bn: "ক্যান্ডিডেটের ভাগ" }, value: `${TRAFFIC_PERCENT} / ${BUCKETS}`, icon: "globe" };
  const traffic: Chip = { label: { en: "Traffic per arm", bn: "প্রতি arm-এ ট্রাফিক" }, value: fmtN(n), icon: "download" };
  const floor: Chip = { label: { en: "Noise floor", bn: "নয়েজ ফ্লোর" }, value: fmtFloor(n), icon: "clock" };
  const compare: Chip = { label: { en: "Gap vs floor", bn: "গ্যাপ বনাম ফ্লোর" }, value: verdict, icon: "hops" };

  if (step <= 0) return [{ label: { en: "Buckets", bn: "বাকেট" }, value: `${BUCKETS}`, icon: "server" }, share];
  if (step === 1) return [share, { label: { en: "Control buckets", bn: "কন্ট্রোল বাকেট" }, value: `${BUCKETS - TRAFFIC_PERCENT} / ${BUCKETS}`, icon: "server" }];
  if (step === 2) return [share, { label: { en: "Gap", bn: "গ্যাপ" }, value: `+${gap().toFixed(2)}`, icon: "hops" }];
  if (step === 3) return [traffic, { ...floor, icon: "clock" }, { label: { en: "Gap", bn: "গ্যাপ" }, value: `+${gap().toFixed(2)}`, icon: "hops" }];
  if (step <= 5) return [traffic, { ...floor, icon: "clock" }, compare];
  if (step === 6) {
    return [
      { label: { en: "Refusal rate", bn: "প্রত্যাখ্যানের হার" }, value: `${pct(REFUSAL_CANDIDATE)} / ${pct(REFUSAL_CONTROL)}`, icon: "server" },
      compare,
      traffic,
    ];
  }
  const b = CATEGORIES[1];
  return [
    { label: { en: "Category B gain", bn: "ধরন B-র গ্যাপ" }, value: b.gain.toFixed(2), icon: "hops" },
    { label: { en: "Category B traffic", bn: "ধরন B-র ট্রাফিক" }, value: `${b.share}%`, icon: "globe" },
    compare,
  ];
}
