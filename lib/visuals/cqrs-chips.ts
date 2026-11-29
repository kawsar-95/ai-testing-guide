import type { Chip } from "./chips.ts";
import { EVENT_COPIES, eventsApplied, lagFrom, modelsAt, readSees, READ_AT_MS, storesAt } from "./cqrs.ts";

/** The live numbers of each step. `live` is the event delay in ms from the slider. */
export function cqrsChips(step: number, live: unknown): readonly Chip[] {
  const lag = lagFrom(live);
  const chips: Chip[] = [];
  if (step < 7) chips.push({ label: { en: "Models", bn: "মডেল" }, value: `${modelsAt(step)}`, icon: "server" });
  chips.push({ label: { en: "Stores", bn: "স্টোর" }, value: `${storesAt(step)}`, icon: "globe" });
  if (step >= 4) chips.push({ label: { en: "Event delay", bn: "ইভেন্টের দেরি" }, value: `${lag} ms`, icon: "clock" });
  if (step === 6) chips.push({ label: { en: `Read at ${READ_AT_MS} ms sees`, bn: `${READ_AT_MS} ms-এ রিড দেখে` }, value: readSees(lag), icon: "download" });
  if (step >= 7) {
    chips.push({ label: { en: "Reader sees", bn: "রিডার দেখে" }, value: readSees(lag), icon: "download" });
    chips.push({ label: { en: "Applied / received", bn: "প্রয়োগ / পাওয়া" }, value: `${eventsApplied(step)} / ${EVENT_COPIES}`, icon: "hops" });
  }
  return chips;
}
