import type { Chip } from "./chips.ts";
import {
  CHART,
  DEGRADE_PCT,
  FIELDS,
  NOT_FOUND_CASES,
  NOT_FOUND_HANDLED,
  QUESTIONS,
  TOTAL_CHARS,
  answerFor,
  answersDiffer,
  cerText,
  fieldsPassed,
  levelFor,
  peakIndex,
  wrongChars,
  worstCer,
} from "./multimodal-ocr-quality.ts";

/** The live numbers of each step. `live` is the quality loss in percent (0 to 100); the stage starts at 25. */
export function multimodalOcrQualityChips(step: number, live: unknown): readonly Chip[] {
  const level = levelFor(step, live);
  const passed: Chip = { label: { en: "Fields passed", bn: "পাস হওয়া ফিল্ড" }, value: `${fieldsPassed(level)} / ${FIELDS.length}`, icon: "download" };
  const worst: Chip = { label: { en: "Worst error rate", bn: "সবচেয়ে বেশি ত্রুটির হার" }, value: cerText(worstCer(level)), icon: "hops" };

  if (step <= 2) {
    const chips: Chip[] = [worst, passed];
    if (step === 2) chips.push({ label: { en: "Quality loss", bn: "মান কমেছে" }, value: `${DEGRADE_PCT[level]}%`, icon: "clock" });
    return chips;
  }
  if (step === 3) {
    return [
      worst,
      passed,
      { label: { en: "Limit per field", bn: "প্রতি ফিল্ডের সীমা" }, value: `≤ ${cerText(FIELDS[0]?.limit ?? 0)}`, icon: "ttl" },
      { label: { en: "Quality loss", bn: "মান কমেছে" }, value: `${DEGRADE_PCT[level]}%`, icon: "clock" },
    ];
  }
  if (step === 4) {
    const right = QUESTIONS.filter((q) => answerFor(q.field).length > 0).length;
    return [
      { label: { en: "Questions", bn: "প্রশ্ন" }, value: `${QUESTIONS.length}`, icon: "server" },
      { label: { en: "Answers right", bn: "সঠিক উত্তর" }, value: `${right} / ${QUESTIONS.length}`, icon: "download" },
      { label: { en: "Answers differ", bn: "উত্তর আলাদা" }, value: answersDiffer() ? "1 / 1" : "0 / 1", icon: "hops" },
    ];
  }
  if (step === 5) {
    const peak = CHART[peakIndex()];
    return [{ label: { en: "Value named", bn: "নাম দেওয়া মান" }, value: `${peak?.value ?? 0}`, icon: "globe" }];
  }
  if (step === 6) {
    return [
      { label: { en: "Not-found handled", bn: "নেই বলা হয়েছে" }, value: `${NOT_FOUND_HANDLED} / ${NOT_FOUND_CASES}`, icon: "download" },
      { label: { en: "Invented", bn: "বানানো" }, value: `${NOT_FOUND_CASES - NOT_FOUND_HANDLED} / ${NOT_FOUND_CASES}`, icon: "hops" },
    ];
  }
  return [
    { label: { en: "Wrong characters", bn: "ভুল অক্ষর" }, value: `${wrongChars(level)} / ${TOTAL_CHARS}`, icon: "hops" },
    passed,
    { label: { en: "Quality loss", bn: "মান কমেছে" }, value: `${DEGRADE_PCT[level]}%`, icon: "clock" },
  ];
}
