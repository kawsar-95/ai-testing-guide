import type { Chip } from "./chips.ts";
import { LOCAL_MS, sceneFor } from "./pacelc.ts";

/** The live numbers of each step. `live` is {w, r} from the sliders; it counts at the steps where the sliders work. */
export function pacelcChips(step: number, live: unknown): readonly Chip[] {
  const sc = sceneFor(step, live);
  const copies: Chip = { label: { en: "Copies", bn: "কপি" }, value: `${sc.n}`, icon: "server" };
  if (step <= 0) {
    return [copies, { label: { en: "Write wait", bn: "রাইটের অপেক্ষা" }, value: `${sc.waitMs} ms`, icon: "clock" }];
  }
  if (step === 1) {
    return [copies, { label: { en: "Copy times", bn: "কপির সময়" }, value: `${LOCAL_MS.join(" / ")} ms`, icon: "hops" }];
  }
  const sum = sc.r + sc.w;
  return [
    copies,
    { label: { en: "Write wait", bn: "রাইটের অপেক্ষা" }, value: `${sc.waitMs} ms`, icon: "clock" },
    { label: { en: "R + W vs N", bn: "R + W বনাম N" }, value: `${sum} ${sum > sc.n ? ">" : "≤"} ${sc.n}`, icon: "hops" },
    { label: { en: "Stale read", bn: "পুরোনো রিড" }, value: sc.consistent ? "no" : "yes", icon: "globe" },
  ];
}
