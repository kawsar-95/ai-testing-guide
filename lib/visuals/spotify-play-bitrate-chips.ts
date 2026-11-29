import type { Chip } from "./chips.ts";
import { DEFAULT_SPEED, clampSpeed, sceneFor } from "./spotify-play-bitrate.ts";

/** The live numbers of each step. `live` is the network speed slider in kbps (it starts at the default). */
export function spotifyPlayBitrateChips(step: number, live: unknown): readonly Chip[] {
  const slider = typeof live === "number" && Number.isFinite(live) ? clampSpeed(live) : DEFAULT_SPEED;
  const s = sceneFor(step, slider);
  return [
    { label: { en: "Network", bn: "নেটওয়ার্ক" }, value: `${s.speed} kbps`, icon: "globe" },
    { label: { en: "Bitrate", bn: "বিটরেট" }, value: `${s.bitrate} kbps`, icon: "server" },
    { label: { en: "Buffer", bn: "বাফার" }, value: `${s.buffer} s`, icon: "clock" },
    { label: { en: "Chunk", bn: "চাঙ্ক" }, value: `${s.chunkKB} KB`, icon: "download" },
  ];
}
