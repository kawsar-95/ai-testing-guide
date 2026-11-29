import type { Chip } from "./chips.ts";
import { EXAMPLE_ROOMS, OVERBOOK_MAX_PERCENT, WRITES_PER_SECOND, sellLimit, stateAt } from "./airbnb-last-room.ts";

/** Live numbers. `live` is the transaction switch (true = one transaction); before a click the step decides. */
export function airbnbLastRoomChips(step: number, live: unknown): readonly Chip[] {
  const s = stateAt(step, live);
  const chips: Chip[] = [
    { label: { en: "Rooms left", bn: "বাকি রুম" }, value: `${s.roomsLeft}`, icon: "server" },
    { label: { en: "Bookings made", bn: "বুকিং হয়েছে" }, value: `${s.bookings}`, icon: "download" },
    { label: { en: "Writes a second", bn: "প্রতি সেকেন্ডে লেখা" }, value: `≈ ${WRITES_PER_SECOND}`, icon: "clock" },
  ];
  if (step >= 7) chips.push({ label: { en: "Sell limit (example)", bn: "বিক্রির সীমা (উদাহরণ)" }, value: `${sellLimit(EXAMPLE_ROOMS, OVERBOOK_MAX_PERCENT)} / ${EXAMPLE_ROOMS}`, icon: "globe" });
  return chips;
}
