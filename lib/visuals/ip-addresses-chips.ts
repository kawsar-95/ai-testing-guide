import type { Chip } from "./chips.ts";
import { DEFAULT_TTL, ROUTERS, clampTtl, sceneFor } from "./ip-addresses.ts";

/** The live numbers of each step. `live` is the start TTL of the slider (1 to 64); the stage starts at 64. */
export function ipAddressesChips(step: number, live: unknown): readonly Chip[] {
  const ttl0 = clampTtl(typeof live === "number" ? live : DEFAULT_TTL);
  const scene = sceneFor(step, ttl0);
  const hops = scene.mode === "path" ? `${scene.forwards} / ${ROUTERS}` : `${scene.forwards}`;
  const chips: Chip[] = [
    { label: { en: "TTL now", bn: "এখন TTL" }, value: `${scene.ttl}`, icon: "ttl" },
    { label: { en: "Routers passed", bn: "পার হওয়া রাউটার" }, value: hops, icon: "hops" },
    { label: { en: "Start TTL", bn: "শুরুর TTL" }, value: `${ttl0}`, icon: "clock" },
  ];
  if (scene.outcome !== "travelling") {
    chips.push({ label: { en: "Delivered", bn: "পৌঁছেছে কি" }, value: scene.outcome === "delivered" ? "✓" : "✗", icon: "download" });
  }
  return chips;
}
