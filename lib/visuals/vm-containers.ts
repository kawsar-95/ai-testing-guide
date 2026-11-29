/**
 * The data behind the VM and containers visual (components/visuals/VmContainersStage.tsx).
 *
 * From the page: a VM runs a complete guest OS (with its own kernel) on a hypervisor; containers
 * share one OS kernel of the host OS, run by a container runtime. Namespaces limit what a
 * container sees, cgroups cap what it uses, an image is the same artifact everywhere.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): a guest OS of 1000 MB, a host OS of 1000 MB
 * and an app of 200 MB. The page gives no sizes; these only show how the sums grow with the
 * number of apps. The stage, the chips and the captions all take their numbers from here.
 */

export const MIN_APPS = 1;
export const MAX_APPS = 8;
export const DEFAULT_APPS = 3;

/** Example sizes in MB (not from the page). */
export const GUEST_OS_MB = 1000;
export const HOST_OS_MB = 1000;
export const APP_MB = 200;

export function clampApps(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_APPS;
  return Math.max(MIN_APPS, Math.min(MAX_APPS, Math.round(n)));
}

/** The number of apps from the slider value (`live`); the stage starts with 3. */
export function appsFromLive(live: unknown): number {
  return typeof live === "number" ? clampApps(live) : DEFAULT_APPS;
}

/** Memory of the apps alone. */
export function appsMemoryMb(n: number): number {
  return n * APP_MB;
}

/** VMs: every app brings its own guest OS. */
export function vmMemoryMb(n: number): number {
  return n * (GUEST_OS_MB + APP_MB);
}

/** Containers: one host OS, then only the apps. */
export function containerMemoryMb(n: number): number {
  return HOST_OS_MB + n * APP_MB;
}

/** Kernels in use: one per VM, one for all containers. */
export function vmKernels(n: number): number {
  return n;
}
export const CONTAINER_KERNELS = 1;

/**
 * Blast radius of one kernel flaw (an illustration, not a measured figure): the flaw sits in one
 * guest OS in the VM case, and in the one kernel that every container shares in the container case.
 */
export const VM_BLAST = 1;
export function containerBlast(n: number): number {
  return n;
}

/** MB as GB with one decimal. */
export function gb(mb: number): string {
  return (mb / 1000).toFixed(1);
}

/** What each step of the visual has drawn. */
export const STEP_HYPERVISOR = 1;
export const STEP_GUEST_OS = 2;
export const STEP_SHARED_KERNEL = 3;
export const STEP_NAMESPACES = 4;
export const STEP_CGROUPS = 5;
export const STEP_IMAGE = 6;
export const STEP_FLAW = 7;

export function hasHypervisor(step: number): boolean {
  return step >= STEP_HYPERVISOR;
}
export function hasGuestOs(step: number): boolean {
  return step >= STEP_GUEST_OS;
}
export function hasSharedKernel(step: number): boolean {
  return step >= STEP_SHARED_KERNEL;
}
export function hasNamespaces(step: number): boolean {
  return step >= STEP_NAMESPACES;
}
export function hasCgroups(step: number): boolean {
  return step >= STEP_CGROUPS;
}
export function hasImage(step: number): boolean {
  return step >= STEP_IMAGE;
}
export function hasFlaw(step: number): boolean {
  return step >= STEP_FLAW;
}
