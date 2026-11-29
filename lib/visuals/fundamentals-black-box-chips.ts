import type { Chip } from "./chips.ts";
import { BOUNDARIES, EP_TESTS, MAX, MIN, PARTITION_COUNT, bugCaught, bugTests, bvaCoverage, bvaValues, failingTests, parseMode } from "./fundamentals-black-box.ts";

/** The live numbers of each step. `live` is the BVA switch: "two" (2-value, the start) or "three". */
export function fundamentalsBlackBoxChips(step: number, live: unknown): readonly Chip[] {
  const mode = parseMode(live);
  const range: Chip = { label: { en: "Valid range", bn: "বৈধ সীমা" }, value: `${MIN}–${MAX}`, icon: "globe" };
  if (step <= 0) return [range];
  if (step === 1) return [range, { label: { en: "Partitions", bn: "পার্টিশন" }, value: `${PARTITION_COUNT}`, icon: "hops" }];
  if (step === 2) {
    return [
      { label: { en: "Partitions", bn: "পার্টিশন" }, value: `${PARTITION_COUNT}`, icon: "hops" },
      { label: { en: "Tests", bn: "টেস্ট" }, value: `${EP_TESTS.length}`, icon: "download" },
      { label: { en: "Coverage", bn: "কভারেজ" }, value: `${EP_TESTS.length} / ${PARTITION_COUNT}`, icon: "server" },
    ];
  }
  if (step === 3) {
    return [
      { label: { en: "Boundary values", bn: "বাউন্ডারি মান" }, value: `${BOUNDARIES.length}`, icon: "hops" },
      range,
    ];
  }
  if (step <= 5) {
    const cov = bvaCoverage(mode);
    return [
      { label: { en: "Tests", bn: "টেস্ট" }, value: `${bvaValues(mode).length}`, icon: "download" },
      { label: { en: "3-value coverage", bn: "৩-ভ্যালু কভারেজ" }, value: `${cov.hit} / ${cov.total}`, icon: "server" },
    ];
  }
  return [
    { label: { en: "Tests at x = 10", bn: "x = 10-এর টেস্ট" }, value: `${bugTests(mode).length}`, icon: "download" },
    { label: { en: "Failing tests", bn: "ব্যর্থ টেস্ট" }, value: `${failingTests(mode).length}`, icon: "server" },
    { label: { en: "Bug caught", bn: "বাগ ধরা পড়ল" }, value: bugCaught(mode) ? "1 / 1" : "0 / 1", icon: "globe" },
  ];
}
