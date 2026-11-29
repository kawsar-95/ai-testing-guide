import type { Chip } from "./chips.ts";
import { AREAS, DEFAULT_PAGE, DOWN_AREA, WRITES_SAVED, WRITE_TARGETS, areasDown, databasesTotal, databasesTouched, pageWorks, queryCount, type PageId } from "./database-federation.ts";

/** The live numbers of each step. `live` is the page switch ("course" or "invoices"); the stage starts on "invoices". */
export function databaseFederationChips(step: number, live: unknown): readonly Chip[] {
  const page: PageId = live === "course" || live === "invoices" ? live : DEFAULT_PAGE;
  const chips: Chip[] = [
    { label: { en: "Queries", bn: "কুয়েরি" }, value: `${queryCount(step, page)}`, icon: "hops" },
    { label: { en: "Databases hit", bn: "ডেটাবেস ছোঁয়া" }, value: `${databasesTouched(step, page)} / ${databasesTotal(step)}`, icon: "server" },
  ];
  if (step === 6) chips.push({ label: { en: "Writes saved", bn: "লেখা সেভ" }, value: `${WRITES_SAVED} / ${WRITE_TARGETS}`, icon: "download" });
  if (step >= 7) {
    chips.push({ label: { en: "Areas down", bn: "বন্ধ এলাকা" }, value: `${areasDown(step)} / ${AREAS.length}`, icon: "globe" });
    chips.push({ label: { en: "This page", bn: "এই পাতা" }, value: pageWorks(page, DOWN_AREA) ? "OK" : "DOWN" });
  }
  return chips;
}
