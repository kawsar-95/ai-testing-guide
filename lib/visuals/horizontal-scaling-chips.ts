import type { Chip } from "./chips.ts";
import { FIRST_LIVE_STEP, SERVER_COUNT, clampLoad, sceneFor } from "./horizontal-scaling.ts";

/**
 * The live numbers of each step, from the same scene that the stage draws.
 * `live` is the demand that the slider sets (a number). Only the steps with the slider use it.
 */
export function horizontalScalingChips(step: number, live: unknown): readonly Chip[] {
  const load = step >= FIRST_LIVE_STEP ? clampLoad(live) : undefined;
  const scene = sceneFor(step, load);
  const demand: Chip = { label: { en: "Demand (req/s)", bn: "চাহিদা (req/s)" }, value: String(scene.demand), icon: "download" };
  const capacity: Chip = { label: { en: "Capacity (req/s)", bn: "ক্ষমতা (req/s)" }, value: String(scene.capacity), icon: "server" };
  const servers: Chip = { label: { en: "Servers up", bn: "চালু server" }, value: `${scene.serversUp} / ${scene.servers.length}`, icon: "server" };
  const served: Chip = { label: { en: "Served", bn: "সেবা পেয়েছে" }, value: `${Math.round(scene.served)} / ${scene.demand}`, icon: "globe" };
  const dropped: Chip = { label: { en: "Dropped (req/s)", bn: "বাদ পড়েছে (req/s)" }, value: String(Math.round(scene.dropped)), icon: "hops" };
  if (step === 0) return [demand, capacity, dropped];
  if (step === 1) {
    return [servers, capacity, { label: { en: "Each gets (req/s)", bn: "প্রতিটি পায় (req/s)" }, value: String(Math.round(scene.demand / scene.serversUp)) }];
  }
  if (step === 4) {
    return [served, { label: { en: "Database limit (req/s)", bn: "ডেটাবেস সীমা (req/s)" }, value: String(scene.dbLimit ?? SERVER_COUNT) }, dropped];
  }
  return [demand, capacity, servers, dropped];
}
