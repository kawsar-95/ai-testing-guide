import type { Chip } from "./chips.ts";
import { FAST_MIN, SLOW_MIN, sceneFor } from "./capstone-ci-required-check.ts";

/** `live` is the required switch (true = the fast suite is a required check); it starts on. */
export function capstoneCiRequiredCheckChips(step: number, live: unknown): readonly Chip[] {
  const required = typeof live === "boolean" ? live : true;
  const scene = sceneFor(step, required);
  return [
    { label: { en: "Exit code", bn: "এক্সিট কোড" }, value: scene.exit === null ? "–" : `${scene.exit}`, icon: "hops" },
    { label: { en: "Required", bn: "রিকোয়ার্ড" }, value: required ? "ON" : "OFF", icon: "server" },
    { label: { en: "Merge", bn: "মার্জ" }, value: scene.allowed === null ? "?" : scene.allowed ? "✓" : "✗", icon: "download" },
    scene.nightly
      ? { label: { en: "Nightly suite", bn: "নাইটলি suite" }, value: `${SLOW_MIN} min`, icon: "clock" }
      : { label: { en: "Fast suite", bn: "দ্রুত suite" }, value: `${FAST_MIN} min`, icon: "clock" },
  ];
}
