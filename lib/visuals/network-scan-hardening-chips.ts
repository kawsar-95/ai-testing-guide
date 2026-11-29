import type { Chip } from "./chips.ts";
import { formatCount, openCount, passwordLogins, scannedPorts } from "./network-scan-hardening.ts";

/** The live numbers of each step. `live` is the ufw switch (true = deny incoming); the stage starts with it on. */
export function networkScanHardeningChips(step: number, live: unknown): readonly Chip[] {
  const ufw = typeof live === "boolean" ? live : true;
  const open = openCount(step, ufw);
  const scanned = scannedPorts(step);
  const chips: Chip[] = [{ label: { en: "Open ports", bn: "খোলা পোর্ট" }, value: open === null ? "?" : `${open}`, icon: "globe" }];
  if (scanned !== null) chips.push({ label: { en: "Ports scanned", bn: "স্ক্যান করা পোর্ট" }, value: formatCount(scanned), icon: "hops" });
  chips.push({ label: { en: "Password logins", bn: "পাসওয়ার্ড লগইন" }, value: passwordLogins(step), icon: "server" });
  return chips;
}
