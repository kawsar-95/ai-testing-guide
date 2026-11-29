/**
 * The data behind the YouTube visual (components/visuals/YoutubeStage.tsx).
 *
 * From the page: the upload goes straight to blob storage in parts through a pre-signed URL; a
 * failed part is sent again alone; workers make 6 or more resolutions; a manifest lists them;
 * the player picks a version from the manifest by network speed (adaptive bitrate); the target
 * for the first frame is under 500 ms; about 100 views for each upload.
 *
 * EXAMPLE NUMBERS (not on the page): the file size (450 MB), the part size (100 MB; the page
 * only says Amazon advises multipart for objects of 100 MB or more), the failed part (part 3),
 * the six rungs and their bitrates (the page gives 8 Mbps for 1080p and 35 to 45 Mbps for 4K as
 * upload settings; the other rungs, and 40 Mbps for 4K, are examples), and the network speeds.
 */

export const FILE_MB = 450;
export const PART_MB = 100;
/** Parts = ceil(size / part size). */
export const CHUNKS = Math.ceil(FILE_MB / PART_MB);
/** The part that fails in the example (0-based), and is sent again alone. */
export const FAILED_PART = 2;

/** From the page. */
export const FIRST_FRAME_TARGET_MS = 500;
export const VIEWS_PER_UPLOAD = 100;

export type Rung = { name: string; mbps: number };

/** The versions of the manifest, from the smallest to the largest. Page: "6 or more resolutions". */
export const RUNGS: readonly Rung[] = [
  { name: "240p", mbps: 0.4 },
  { name: "360p", mbps: 0.8 },
  { name: "480p", mbps: 1.5 },
  { name: "720p", mbps: 4 },
  { name: "1080p", mbps: 8 },
  { name: "4K", mbps: 40 },
];

/** The notches of the speed slider, in Mbps. */
export const SPEEDS: readonly number[] = [0.3, 1, 2, 5, 10, 50];
/** The speed before the drop, and the speed after it, in the example. */
export const START_MBPS = 10;
export const DROP_MBPS = 1;

/** The speed a step shows. Until the reader moves the slider, the network drops at step 6. */
export function speedFor(step: number, live: unknown): number {
  if (typeof live === "number" && SPEEDS.includes(live)) return live;
  return step >= 6 ? DROP_MBPS : START_MBPS;
}

/** The index of the picked rung: the highest rung whose bitrate fits; the lowest if none fits. */
export function pickIndex(speed: number): number {
  let picked = 0;
  RUNGS.forEach((r, i) => {
    if (r.mbps <= speed) picked = i;
  });
  return picked;
}

export function pickRung(speed: number): Rung {
  return RUNGS[pickIndex(speed)] ?? RUNGS[0]!;
}

export type PartState = "idle" | "sending" | "ok" | "failed";

/** The state of each part at a step of the visual (0 to 7). */
export function partStates(step: number): readonly PartState[] {
  const all = (s: PartState): PartState[] => Array.from({ length: CHUNKS }, () => s);
  if (step <= 0) return all("idle");
  if (step === 1) return all("idle").map((_, i) => (i < 3 ? "ok" : i === 3 ? "sending" : "idle"));
  if (step === 2) return all("ok").map((s, i) => (i === FAILED_PART ? "failed" : s));
  if (step >= 7) return all("failed");
  return all("ok");
}

export function partsDone(step: number): number {
  return partStates(step).filter((s) => s === "ok").length;
}

/** Parts sent a second time. Only the failed part, never the whole file. */
export function partsResent(step: number): number {
  return step >= 3 && step <= 6 ? 1 : 0;
}

/** How many versions the workers have made at a step. */
export function versionsMade(step: number): number {
  return step >= 3 && step <= 6 ? RUNGS.length : 0;
}

/** The upload is refused at the last step: the signed link has expired. */
export function uploadRefused(step: number): boolean {
  return step >= 7;
}
