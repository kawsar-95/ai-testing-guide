import type { Chip } from "./chips.ts";
import { DOWNTIME_MIN, sceneFor, toLive } from "./vertical-scaling.ts";

/** The live numbers of each step. `live` is { cpus, slow } from the size buttons and the query switch. */
export function verticalScalingChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, toLive(live));
  const chips: Chip[] = [
    { label: { en: "CPU use", bn: "CPU ব্যবহার" }, value: scene.down ? "–" : `${scene.cpuPct}%`, icon: "server" },
    { label: { en: "Capacity", bn: "সক্ষমতা" }, value: `${scene.capacityX}x` },
    { label: { en: "Response", bn: "সাড়ার সময়" }, value: scene.down ? "–" : `${scene.responseMs} ms`, icon: "clock" },
  ];
  if (step === 1) chips.push({ label: { en: "Downtime", bn: "ডাউনটাইম" }, value: `${DOWNTIME_MIN} min`, icon: "ttl" });
  return chips;
}
