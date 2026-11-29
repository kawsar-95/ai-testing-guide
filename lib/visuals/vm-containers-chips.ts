import type { Chip } from "./chips.ts";
import {
  CONTAINER_KERNELS,
  appsFromLive,
  appsMemoryMb,
  containerBlast,
  containerMemoryMb,
  gb,
  hasFlaw,
  hasGuestOs,
  hasSharedKernel,
  vmKernels,
  vmMemoryMb,
  VM_BLAST,
} from "./vm-containers.ts";

/** The live numbers of each step. `live` is the slider (number of apps); the stage starts with 3. */
export function vmContainersChips(step: number, live: unknown): readonly Chip[] {
  const n = appsFromLive(live);
  const chips: Chip[] = [{ label: { en: "Apps", bn: "অ্যাপ" }, value: `${n}`, icon: "server" }];

  let memory = `${gb(appsMemoryMb(n))} GB`;
  if (hasSharedKernel(step)) memory = `${gb(vmMemoryMb(n))} / ${gb(containerMemoryMb(n))} GB`;
  else if (hasGuestOs(step)) memory = `${gb(vmMemoryMb(n))} GB`;
  chips.push({ label: { en: "Memory", bn: "মেমরি" }, value: memory, icon: "download" });

  if (hasGuestOs(step)) {
    const kernels = hasSharedKernel(step) ? `${vmKernels(n)} / ${CONTAINER_KERNELS}` : `${vmKernels(n)}`;
    chips.push({ label: { en: "Kernels", bn: "কার্নেল" }, value: kernels, icon: "globe" });
  }
  if (hasFlaw(step)) {
    chips.push({ label: { en: "Flaw reaches", bn: "ত্রুটি পৌঁছায়" }, value: `${VM_BLAST} / ${containerBlast(n)}`, icon: "hops" });
  }
  return chips;
}
