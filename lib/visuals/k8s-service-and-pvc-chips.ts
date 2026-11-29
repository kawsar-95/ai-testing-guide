import type { Chip } from "./chips.ts";
import { CLAIM, CLUSTER_IP, POD_COUNT, SELECTOR_OK, SELECTOR_TYPO, claimState, endpointCount, isStorageStep, matchingPods, typoFor } from "./k8s-service-and-pvc.ts";

/** The live numbers of each step. `live` is the selector control (true = the typo app=wbe). */
export function k8sServiceAndPvcChips(step: number, live: unknown): readonly Chip[] {
  if (isStorageStep(step)) {
    return [
      { label: { en: "Claim", bn: "ক্লেম" }, value: `${CLAIM.size} · ${CLAIM.mode}`, icon: "download" },
      { label: { en: "PVC state", bn: "PVC স্টেট" }, value: claimState(step) ?? "Pending", icon: "server" },
      { label: { en: "StorageClass", bn: "স্টোরেজ ক্লাস" }, value: CLAIM.className, icon: "globe" },
    ];
  }
  const typo = typoFor(step, live);
  const selector: Chip = { label: { en: "Selector", bn: "সিলেক্টর" }, value: typo ? SELECTOR_TYPO : SELECTOR_OK, icon: "hops" };
  const ip: Chip = { label: { en: "Cluster IP", bn: "ক্লাস্টার IP" }, value: CLUSTER_IP, icon: "globe" };
  if (step === 0) return [ip, { label: { en: "Pods", bn: "পড" }, value: `${POD_COUNT}`, icon: "server" }];
  if (step === 1) return [selector, { label: { en: "Matching Pods", bn: "মিলে যাওয়া পড" }, value: `${matchingPods(typo)} / ${POD_COUNT}`, icon: "server" }];
  return [selector, { label: { en: "Endpoints", bn: "এন্ডপয়েন্ট" }, value: `${endpointCount(typo)} / ${POD_COUNT}`, icon: "server" }, ip];
}
