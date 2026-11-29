import type { Chip } from "./chips.ts";
import { POLICY_ORDER, SIDECARS, certificates, encryptedShare, modeFor, plaintextAccepted, legacyCalls, refusedCalls } from "./cncf-network-security-observability.ts";

/** The live numbers of each step. `live` is the mode switch ("permissive" or "mtls-only"). */
export function cncfNetworkSecurityObservabilityChips(step: number, live: unknown): readonly Chip[] {
  const mode = modeFor(step, live);
  const share = encryptedShare(step);
  const mtls: Chip = { label: { en: "mTLS calls", bn: "mTLS কল" }, value: `${share.encrypted} / ${share.sent}`, icon: "hops" };
  const certs: Chip = { label: { en: "Certificates", bn: "সার্টিফিকেট" }, value: `${certificates(step)} / ${SIDECARS}`, icon: "ttl" };
  if (step < 2) {
    return [{ label: { en: "Sidecars", bn: "সাইডকার" }, value: `${SIDECARS}`, icon: "server" }, certs];
  }
  if (step === 2) return [mtls, certs];
  const chips: Chip[] = [
    mtls,
    { label: { en: "Plaintext accepted", bn: "প্লেইনটেক্সট গৃহীত" }, value: `${plaintextAccepted(step, mode)} / ${legacyCalls(step)}`, icon: "download" },
    { label: { en: "Refused", bn: "প্রত্যাখ্যাত" }, value: `${refusedCalls(step, mode)}`, icon: "clock" },
  ];
  if (step >= 6) chips.push({ label: { en: "Policy order", bn: "নীতির ক্রম" }, value: POLICY_ORDER.join(" > "), icon: "globe" });
  return chips;
}
