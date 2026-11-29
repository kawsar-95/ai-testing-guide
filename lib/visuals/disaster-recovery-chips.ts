import type { Chip } from "./chips.ts";
import {
  BACKUP_INTERVAL_MIN,
  costRank,
  fmtMinutes,
  rpoMin,
  rtoMin,
  strategyFromLive,
  TARGET_RPO_MIN,
  TARGET_RTO_MIN,
  targetsMet,
} from "./disaster-recovery.ts";

/** The live numbers of each step. `live` is the index (0 to 3) of the chosen strategy. */
export function disasterRecoveryChips(step: number, live: unknown): readonly Chip[] {
  const s = strategyFromLive(live);
  const interval: Chip = { label: { en: "Backup interval", bn: "ব্যাকআপের ব্যবধান" }, value: fmtMinutes(BACKUP_INTERVAL_MIN), icon: "clock" };
  const rpo: Chip = { label: { en: "RPO (data lost)", bn: "RPO (হারানো ডেটা)" }, value: fmtMinutes(rpoMin(s)), icon: "clock" };
  const rto: Chip = { label: { en: "RTO (downtime)", bn: "RTO (বন্ধ থাকা)" }, value: fmtMinutes(rtoMin(s)), icon: "ttl" };
  const cost: Chip = { label: { en: "Cost rank", bn: "খরচের ক্রম" }, value: `${costRank(s)} / 4`, icon: "server" };
  if (step <= 0) {
    return [interval, { label: { en: "Targets RPO / RTO", bn: "লক্ষ্য RPO / RTO" }, value: `${fmtMinutes(TARGET_RPO_MIN)} / ${fmtMinutes(TARGET_RTO_MIN)}`, icon: "globe" }];
  }
  if (step === 1) return [rpo, interval];
  if (step === 2) return [rpo, rto];
  if (step === 3) return [rpo, rto, cost];
  if (step === 4) return [rpo, rto, { label: { en: "Targets met", bn: "লক্ষ্য পূরণ" }, value: `${targetsMet(s)} / 2`, icon: "globe" }];
  return [{ label: { en: "Lost on restore", bn: "রিস্টোরে হারায়" }, value: fmtMinutes(BACKUP_INTERVAL_MIN), icon: "download" }, rto, cost];
}
