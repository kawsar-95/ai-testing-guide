import type { Chip } from "./chips.ts";
import { FORMAT_CASES, FORMAT_PASSED, GENERAL_CASES, REGRESSED, clampWeight, costCentsPer1k, delta, dollars, extraCostCents, netHundredths, signed, signedInt, weightedDeltaHundredths } from "./finetune-vs-base.ts";

/** The live numbers of each step. `live` is the weight on general capability, 0 to 100 (default 50). */
export function finetuneVsBaseChips(step: number, live: unknown): readonly Chip[] {
  const w = clampWeight(live);
  const weight: Chip = { label: { en: "General weight", bn: "সাধারণের ওজন" }, value: `${w}%`, icon: "globe" };
  const weighted: Chip = { label: { en: "Weighted delta", bn: "ওজনসহ ডেল্টা" }, value: signed(weightedDeltaHundredths(w)), icon: "hops" };
  switch (Math.max(0, Math.min(step, 6))) {
    case 0:
      return [{ label: { en: "Datasets × models", bn: "ডেটাসেট × মডেল" }, value: "2 × 2", icon: "server" }, weight];
    case 1:
      return [{ label: { en: "Target delta", bn: "টার্গেট ডেল্টা" }, value: signedInt(delta("target")), icon: "hops" }, weighted, weight];
    case 2:
      return [{ label: { en: "General delta", bn: "সাধারণ ডেল্টা" }, value: signedInt(delta("general")), icon: "hops" }, weighted, weight];
    case 3:
      return [{ label: { en: "Regressed cases", bn: "রিগ্রেস্ড কেস" }, value: `${REGRESSED} / ${GENERAL_CASES}`, icon: "hops" }, weighted];
    case 4:
      return [{ label: { en: "Format ok", bn: "ফরম্যাট ঠিক" }, value: `${FORMAT_PASSED} / ${FORMAT_CASES}`, icon: "download" }, { label: { en: "Regressed cases", bn: "রিগ্রেস্ড কেস" }, value: `${REGRESSED} / ${GENERAL_CASES}`, icon: "hops" }];
    case 5:
      return [{ label: { en: "Cost per 1k", bn: "প্রতি 1k খরচ" }, value: dollars(costCentsPer1k("tuned")), icon: "clock" }, { label: { en: "Extra cost", bn: "বাড়তি খরচ" }, value: `+${dollars(extraCostCents())}`, icon: "clock" }, weighted];
    default:
      return [{ label: { en: "Net", bn: "নেট" }, value: signed(netHundredths(w)), icon: "hops" }, { label: { en: "Extra cost", bn: "বাড়তি খরচ" }, value: `+${dollars(extraCostCents())}`, icon: "clock" }, weight];
  }
}
