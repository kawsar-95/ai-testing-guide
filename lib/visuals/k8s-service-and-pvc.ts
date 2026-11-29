/**
 * The data behind the Kubernetes Service and PVC visual (components/visuals/K8sServiceAndPvcStage.tsx).
 *
 * From the page: a Service gets a cluster IP (10.96.62.252 in the run). Its selector (app=web)
 * picks Pods, and the EndpointSlice lists their IPs. In the run, a typo in the selector
 * (app=wbe) gave an empty EndpointSlice and the request was refused. A claim (100Mi,
 * ReadWriteOnce) names no class, so the default StorageClass "standard" applies; it is Pending
 * until a Pod uses it (WaitForFirstConsumer), then Bound one-to-one to a PV. With no matching
 * volume a claim stays unbound indefinitely.
 *
 * Example numbers (not on the page): the page's run had TWO Pods (10.244.0.32 and .33); the
 * visual draws a THIRD Pod, 10.244.0.34, so that "3 of 3 match" can be told from "0 of 3".
 */

export const CLUSTER_IP = "10.96.62.252";
export const SELECTOR_OK = "app=web";
export const SELECTOR_TYPO = "app=wbe";
export const POD_LABEL = "app=web";

/** Pod IPs. The first two are from the page's run; the third is an example number. */
export const POD_IPS: readonly string[] = ["10.244.0.32", "10.244.0.33", "10.244.0.34"];
export const POD_COUNT = POD_IPS.length;

export const CLAIM = { size: "100Mi", mode: "RWO", className: "standard", binding: "WaitForFirstConsumer" } as const;

export type ClaimState = "Pending" | "Bound";

/** The first step (0-based) that shows the storage side. */
export const STORAGE_FROM = 5;

export function isStorageStep(step: number): boolean {
  return step >= STORAGE_FROM;
}

/**
 * Is the selector a typo? `live` is the control (true = app=wbe). Before the reader touches
 * the control it is undefined: the selector is right until step 4 ("Typo leaves no endpoints").
 */
export function typoFor(step: number, live: unknown): boolean {
  return typeof live === "boolean" ? live : step >= 4;
}

/** Pods whose labels match the selector. */
export function matchingPods(typo: boolean): number {
  return typo ? 0 : POD_COUNT;
}

/** Endpoints in the EndpointSlice: the matching Pods. */
export function endpointCount(typo: boolean): number {
  return matchingPods(typo);
}

/** The IPs the EndpointSlice lists. */
export function endpointIps(typo: boolean): readonly string[] {
  return POD_IPS.slice(0, endpointCount(typo));
}

/** A request reaches a Pod only when the Service has at least one endpoint. */
export function requestRefused(typo: boolean): boolean {
  return endpointCount(typo) === 0;
}

/** The state of the claim at a step of the visual; null before the storage steps. */
export function claimState(step: number): ClaimState | null {
  if (step < STORAGE_FROM) return null;
  return step === 6 ? "Bound" : "Pending";
}

/** Is a matching PV bound to the claim at this step? One claim, one volume. */
export function boundVolumes(step: number): number {
  return claimState(step) === "Bound" ? 1 : 0;
}
