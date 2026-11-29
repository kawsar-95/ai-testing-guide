import type { Chip } from "./chips.ts";
import { PLAYS, QUESTIONS, SHARE_DEFAULT, START_SECONDS, SHARE_TARGET, VIEWERS, answered, clampShare, fmt, isVague, passingPlays, testRuns, verdict } from "./requirements.ts";

/** The live numbers of each step. `live` is the slider: the measured share (%) of plays that start in under 3 s. */
export function requirementsChips(step: number, live: unknown): readonly Chip[] {
  const share = typeof live === "number" ? clampShare(live) : SHARE_DEFAULT;
  const vague = isVague(step);
  const n = answered(step);
  const chips: Chip[] = [];
  if (step < 4 && !vague) chips.push({ label: { en: "Questions answered", bn: "উত্তর পাওয়া প্রশ্ন" }, value: `${n} / ${QUESTIONS}`, icon: "hops" });
  chips.push({ label: { en: "Viewers at once", bn: "একসাথে দর্শক" }, value: vague || (n < 1 && step < 4) ? "—" : fmt(VIEWERS), icon: "server" });
  if (n >= 2 || step >= 4 || vague) chips.push({ label: { en: "Start under", bn: "শুরু হবে" }, value: vague ? "—" : `${START_SECONDS} s · ${SHARE_TARGET}%`, icon: "clock" });
  if (testRuns(step)) {
    chips.push({ label: { en: "Plays under 3 s", bn: "৩ s-এর কম প্লে" }, value: `${fmt(passingPlays(share))} / ${fmt(PLAYS)}`, icon: "download" });
    const v = verdict(share, vague);
    chips.push({ label: { en: "Verdict", bn: "রায়" }, value: v === "pass" ? "PASS" : v === "fail" ? "FAIL" : "—", icon: "globe" });
  }
  return chips.slice(0, 4);
}
