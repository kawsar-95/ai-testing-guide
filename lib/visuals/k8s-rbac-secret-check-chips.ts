import type { Chip } from "./chips.ts";
import { DECODE_STEPS, ENCRYPTED_AT_REST, matchingRules, printed, question } from "./k8s-rbac-secret-check.ts";

/** The live numbers of each step. `live` is the index (0-3) of the can-i question; the stage starts at 0. */
export function k8sRbacSecretCheckChips(step: number, live: unknown): readonly Chip[] {
  const q = question(typeof live === "number" ? live : 0);
  const chips: Chip[] = [
    { label: { en: "Rules matching", bn: "মিলে যাওয়া নিয়ম" }, value: `${matchingRules(q)}`, icon: "hops" },
    { label: { en: "can-i answer", bn: "can-i উত্তর" }, value: printed(q), icon: "server" },
  ];
  if (step >= 7) chips.push({ label: { en: "Encrypted at rest", bn: "এনক্রিপ্ট করা (at rest)" }, value: ENCRYPTED_AT_REST ? "yes" : "no", icon: "globe" });
  else if (step >= 6) chips.push({ label: { en: "Commands to decode", bn: "ডিকোডের কমান্ড" }, value: `${DECODE_STEPS}`, icon: "download" });
  else if (step >= 5) chips.push({ label: { en: "Secret value", bn: "Secret-এর মান" }, value: "base64", icon: "download" });
  return chips;
}
