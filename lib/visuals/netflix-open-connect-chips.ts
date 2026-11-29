import type { Chip } from "./chips.ts";
import { healthyCount, levelFor, OCA_NAME, parseLive, servingAt, STEP, TOTAL_OCAS, distanceAt } from "./netflix-open-connect.ts";

/** The live numbers of each step. `live` is { bandwidth, down } from the slider and the switch. */
export function netflixOpenConnectChips(step: number, live: unknown): readonly Chip[] {
  const { bandwidth, down } = parseLive(live);
  const chips: Chip[] = [
    { label: { en: "OCAs healthy", bn: "সুস্থ OCA" }, value: `${healthyCount(step, down)} / ${TOTAL_OCAS}`, icon: "server" },
    { label: { en: "Bitrate", bn: "বিটরেট" }, value: `${levelFor(bandwidth)} Mbps`, icon: "download" },
  ];
  if (step >= STEP.steer) {
    const ms = distanceAt(step, down);
    chips.push({ label: { en: "Distance", bn: "দূরত্ব" }, value: ms === null ? "—" : `${ms} ms`, icon: "clock" });
  }
  if (step >= STEP.play) {
    const id = servingAt(step, down);
    chips.push({ label: { en: "Playing from", bn: "চলছে যেখান থেকে" }, value: id ? OCA_NAME[id] : "—", icon: "globe" });
  }
  return chips;
}
