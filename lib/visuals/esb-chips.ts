import type { Chip } from "./chips.ts";
import { appsAffected, busLinks, clampApps, directLinks, linksSaved, newAppDirectLinks, NEW_APP_BUS_LINKS, BUS_STEP } from "./esb.ts";

/** The live numbers of each step. `live` is the number of apps (3 to 8) from the slider. */
export function esbChips(step: number, live: unknown): readonly Chip[] {
  const n = clampApps(live);
  const apps: Chip = { label: { en: "Apps", bn: "অ্যাপ" }, value: `${n}`, icon: "server" };
  const direct: Chip = { label: { en: "Direct links", bn: "সরাসরি লিংক" }, value: `${directLinks(n)}`, icon: "hops" };
  const bus: Chip = { label: { en: "Bus links", bn: "বাসের লিংক" }, value: `${busLinks(n)}`, icon: "globe" };
  if (step <= 0) return [apps];
  if (step === 1) return [apps, direct];
  if (step === 2) return [direct, { label: { en: "New app adds", bn: "নতুন অ্যাপে যোগ" }, value: `${newAppDirectLinks(n)}`, icon: "download" }];
  if (step === BUS_STEP + 3) return [bus, { label: { en: "New app adds", bn: "নতুন অ্যাপে যোগ" }, value: `${NEW_APP_BUS_LINKS}`, icon: "download" }, direct];
  if (step >= BUS_STEP + 4) return [direct, bus, { label: { en: "Apps hit by a bus change", bn: "বাস বদলালে প্রভাবিত অ্যাপ" }, value: `${appsAffected(n)} / ${n}`, icon: "clock" }];
  return [direct, bus, { label: { en: "Links saved", bn: "বাঁচানো লিংক" }, value: `${linksSaved(n)}`, icon: "download" }];
}
