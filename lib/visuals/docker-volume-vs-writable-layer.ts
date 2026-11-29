/**
 * The data behind the "volume vs writable layer" visual
 * (components/visuals/DockerVolumeVsWritableLayerStage.tsx).
 *
 * The page says: files made in a container go to its writable layer, and that data is gone when the
 * container is destroyed. A volume outlives its container, and it is not removed automatically.
 * A bind mount is a host folder; it has write access to the host by default, and `ro` prevents that.
 *
 * EXAMPLE NUMBERS: the page gives no file counts. The visual uses FILES = 3 files per write as an
 * example, so you can see a count go to 0 or stay.
 */

export type Mount = "volume" | "bind" | "bind-ro";

export const MOUNTS: readonly Mount[] = ["volume", "bind", "bind-ro"];

/** Example number: files written by the container each time (not from the page). */
export const FILES = 3;

/** The last step of the visual (6 steps, 0 to 5). */
export const LAST_STEP = 5;

/** Turn the control's value into a mount; anything else is the volume (the stage starts there). */
export function parseMount(live: unknown): Mount {
  return live === "bind" || live === "bind-ro" || live === "volume" ? live : "volume";
}

/** Step 0: write with no mount. Step 1: add a mount. Step 2: write to the mount. Step 3: remove the container. */
export function containerAlive(step: number): boolean {
  return step < 3;
}

/** Files in the writable layer: written at step 0, gone with the container at step 3. */
export function layerFiles(step: number): number {
  return step < 3 ? FILES : 0;
}

/** Files in the mounted store (volume or host folder). A read-only bind mount prevents the write. */
export function storeFiles(step: number, mount: Mount): number {
  if (step < 2) return 0;
  return mount === "bind-ro" ? 0 : FILES;
}

/** Files changed on the host: only a bind mount without ro writes there. */
export function hostChanged(step: number, mount: Mount): number {
  return mount === "bind" ? storeFiles(step, mount) : 0;
}

/** Files the new container sees when it mounts the same store (step 4 and later). */
export function newContainerSees(step: number, mount: Mount): number {
  return step >= 4 ? storeFiles(step, mount) : 0;
}

/** Files that survive removing the container, for each kind of mount. */
export function keptAfterRemove(mount: Mount): number {
  return storeFiles(3, mount);
}

/** Files lost with the container: whatever sat in the writable layer. */
export function lostOnRemove(): number {
  return layerFiles(2) - layerFiles(3);
}
