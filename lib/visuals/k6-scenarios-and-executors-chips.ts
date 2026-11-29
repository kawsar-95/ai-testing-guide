import type { Chip } from "./chips.ts";
import {
  CLOSED_VUS,
  TOTAL_VUS,
  SCENARIOS,
  closedPerMin,
  defaultT,
  droppedPerMin,
  openStartedPerMin,
  poolFor,
  snapT,
  vusBusy,
} from "./k6-scenarios-and-executors.ts";

/** The live numbers of each step. `live` is the slider value: server response time in seconds. */
export function k6ScenariosAndExecutorsChips(step: number, live: unknown): readonly Chip[] {
  const t = typeof live === "number" ? snapT(live) : defaultT(step);
  const pool = poolFor(step);
  const response: Chip = { label: { en: "Response", bn: "সাড়া" }, value: `${t} s`, icon: "clock" };
  const closed: Chip = { label: { en: "Closed starts", bn: "ক্লোজড শুরু" }, value: `${closedPerMin(t)} / min`, icon: "hops" };
  const open: Chip = { label: { en: "Open starts", bn: "ওপেন শুরু" }, value: `${openStartedPerMin(t, pool)} / min`, icon: "download" };
  const busy: Chip = { label: { en: "VUs busy", bn: "ব্যস্ত VU" }, value: `${vusBusy(t, pool)} / ${pool}`, icon: "server" };
  const dropped: Chip = { label: { en: "Dropped", bn: "বাদ" }, value: `${droppedPerMin(t, pool)} / min`, icon: "ttl" };

  if (step <= 0) {
    return [
      { label: { en: "Scenarios", bn: "সিনারিও" }, value: `${SCENARIOS.length}`, icon: "globe" },
      { label: { en: "VUs", bn: "VU" }, value: `${TOTAL_VUS}`, icon: "server" },
    ];
  }
  if (step === 1) return [response, { ...closed, label: { en: `Closed · ${CLOSED_VUS} VU`, bn: `ক্লোজড · ${CLOSED_VUS} VU` } }];
  if (step <= 3) return [response, closed, open];
  if (step <= 5) return [closed, open, busy];
  return [closed, open, busy, dropped];
}
