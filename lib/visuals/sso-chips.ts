import type { Chip } from "./chips.ts";
import { ageSeconds, CHECK_COUNT, checksPassed, passwordsTyped, sessionsOpen, VALIDITY_SECONDS } from "./sso.ts";

/**
 * The live numbers of each step. `live` is the audience switch: true = the assertion made for
 * App A is sent to App B (wrong audience). The stage starts with true, and only step 7 uses it.
 */
export function ssoChips(step: number, live: unknown): readonly Chip[] {
  const wrong = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Passwords typed", bn: "পাসওয়ার্ড লেখা" }, value: `${passwordsTyped(step)}`, icon: "server" },
    { label: { en: "Checks passed", bn: "যাচাই পাস" }, value: `${checksPassed(step, wrong)} / ${CHECK_COUNT}`, icon: "hops" },
  ];
  const age = ageSeconds(step, wrong);
  if (age !== null) chips.push({ label: { en: "Assertion age", bn: "অ্যাসারশনের বয়স" }, value: `${age} s / ${VALIDITY_SECONDS} s`, icon: "clock" });
  chips.push({ label: { en: "Sessions open", bn: "সেশন খোলা" }, value: `${sessionsOpen(step, wrong)}`, icon: "globe" });
  return chips;
}
