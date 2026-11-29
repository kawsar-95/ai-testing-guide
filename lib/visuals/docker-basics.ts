/**
 * The data behind the Docker Basics visual (components/visuals/DockerBasicsStage.tsx).
 *
 * The page teaches: `docker run` pulls the image if it is missing; the image is an ordered stack
 * of read-only, immutable layers; the container adds one thin writable layer on top; a stopped
 * container keeps its writable layer; `docker rm` deletes the container and its writable layer;
 * data written to the container layer does not persist when the container is destroyed, so data
 * that must survive goes in a volume.
 *
 * Example numbers (not on the page): the image has 4 layers, the three older layers are 29, 41 and
 * 5 MB, and the file is 4 KB. The 1.65 MB size of the newest layer is from the page's own run.
 */

/** Sizes in MB of the image layers, oldest first. Only the last (1.65 MB) is from the page. */
export const LAYER_MB: readonly number[] = [29, 41, 5, 1.65];

export const IMAGE_LAYERS = LAYER_MB.length;

/** Example size of the file the tester writes, in KB. */
export const WRITE_KB = 4;

export const FILE_NAME = "a.txt";

export const LAST_STEP = 7;

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, LAST_STEP));
}

/** Total image size in MB (rounded to 2 decimals). */
export function imageMb(): number {
  return Math.round(LAYER_MB.reduce((sum, mb) => sum + mb, 0) * 100) / 100;
}

/** How many read-only image layers are on the machine at a step. They arrive at step 1. */
export function readOnlyLayers(step: number): number {
  return clampStep(step) >= 1 ? IMAGE_LAYERS : 0;
}

export type ContainerState = "none" | "running" | "stopped" | "removed";

/** The container: made at step 3, stopped at 5, removed at 6, a new one runs at 7. */
export function containerState(step: number): ContainerState {
  const s = clampStep(step);
  if (s < 3) return "none";
  if (s === 5) return "stopped";
  if (s === 6) return "removed";
  return "running";
}

/** Is the container's thin writable layer there? It goes away with the container. */
export function writableLayers(step: number): number {
  const state = containerState(step);
  return state === "running" || state === "stopped" ? 1 : 0;
}

/** All layers on the stage: read-only ones plus the writable one. */
export function totalLayers(step: number): number {
  return readOnlyLayers(step) + writableLayers(step);
}

/** KB of data in the writable layer. With a volume, the file goes to the volume instead. */
export function writableKb(step: number, volume: boolean): number {
  const s = clampStep(step);
  return (s === 4 || s === 5) && !volume ? WRITE_KB : 0;
}

/** KB of data on the volume (only with a volume, from the write at step 4). */
export function volumeKb(step: number, volume: boolean): number {
  return volume && clampStep(step) >= 4 ? WRITE_KB : 0;
}

export type FileWhere = "none" | "writable" | "volume";

/** Where the file is at a step. */
export function fileWhere(step: number, volume: boolean): FileWhere {
  if (volumeKb(step, volume) > 0) return "volume";
  if (writableKb(step, volume) > 0) return "writable";
  return "none";
}

/** KB of data left after the container is removed (from step 6). */
export function dataLeftKb(step: number, volume: boolean): number {
  return clampStep(step) >= 6 ? writableKb(step, volume) + volumeKb(step, volume) : 0;
}

/** The image layers never change, at every step. */
export function imageChanged(): boolean {
  return false;
}
