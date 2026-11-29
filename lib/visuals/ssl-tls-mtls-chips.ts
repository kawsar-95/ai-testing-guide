import type { Chip } from "./chips.ts";
import { certsChecked, certsTotal, encrypted, outcome, versionShown, KEYS_STEP } from "./ssl-tls-mtls.ts";

/** The live numbers of each step. `live` is the mTLS switch (true = mutual TLS); the stage starts with plain TLS. */
export function sslTlsMtlsChips(step: number, live: unknown): readonly Chip[] {
  const mtls = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Version", bn: "ভার্সন" }, value: versionShown(step), icon: "globe" },
    { label: { en: "Certificates checked", bn: "যাচাই হওয়া সার্টিফিকেট" }, value: `${certsChecked(step, mtls)} / ${certsTotal(mtls)}`, icon: "server" },
  ];
  if (step >= KEYS_STEP) {
    chips.push({ label: { en: "Encrypted", bn: "এনক্রিপ্টেড" }, value: encrypted(step, mtls) ? "✓" : "✗", icon: "download" });
    chips.push({ label: { en: "Connected", bn: "সংযোগ" }, value: outcome(step, mtls) === "connected" ? "✓" : "✗", icon: "hops" });
  }
  return chips;
}
