/**
 * The data behind the mutual TLS visual (components/visuals/CncfNetworkSecurityObservabilityStage.tsx).
 *
 * From the page (Istio): Envoy sidecars mediate the traffic; Istiod acts as a Certificate Authority
 * and generates certificates for mutual TLS; the client side Envoy starts a mutual TLS handshake with
 * the server side Envoy; permissive mode accepts plaintext and mutual TLS at the same time; the
 * operator can then set the server to mutual TLS only mode; authorization policies are checked in
 * the order CUSTOM, DENY, ALLOW and a deny policy takes precedence over an allow policy.
 *
 * EXAMPLE NUMBERS (not on the page): 2 sidecars, 3 calls from the mesh client, 1 call from the
 * legacy caller. They only make the share of encrypted calls countable.
 */

export type Mode = "permissive" | "mtls-only";

export const MODES: readonly Mode[] = ["permissive", "mtls-only"];

/** Example: services with an Envoy sidecar (the legacy caller has none). */
export const SIDECARS = 2;
/** Example: calls from the mesh client in one round. */
export const MESH_CALLS = 3;
/** Example: calls from the legacy caller in one round. */
export const LEGACY_CALLS = 1;

/** The order in which Istio checks authorization policies (page). */
export const POLICY_ORDER: readonly string[] = ["CUSTOM", "DENY", "ALLOW"];

export function isMode(value: unknown): value is Mode {
  return value === "permissive" || value === "mtls-only";
}

/** The mode in force: the switch if it was pressed, else permissive until the "switch" step (4). */
export function modeFor(step: number, live: unknown): Mode {
  if (isMode(live)) return live;
  return step >= 4 ? "mtls-only" : "permissive";
}

/** Sidecars drawn from step 0. */
export function sidecars(step: number): number {
  return step >= 0 ? SIDECARS : 0;
}

/** Istiod hands one certificate to each sidecar at step 1. */
export function certificates(step: number): number {
  return step >= 1 ? SIDECARS : 0;
}

/** Mesh calls run over mTLS from step 2. */
export function meshCalls(step: number): number {
  return step >= 2 ? MESH_CALLS : 0;
}

/** The legacy caller sends its call at step 3, is idle at step 4 (the switch), and calls again from step 5. */
export function legacyCalls(step: number): number {
  return step === 3 || step >= 5 ? LEGACY_CALLS : 0;
}

export function plaintextAccepted(step: number, mode: Mode): number {
  return mode === "permissive" ? legacyCalls(step) : 0;
}

export function refusedCalls(step: number, mode: Mode): number {
  return mode === "mtls-only" ? legacyCalls(step) : 0;
}

/** Calls that were encrypted, out of the calls sent. */
export function encryptedShare(step: number): { encrypted: number; sent: number } {
  const encrypted = meshCalls(step);
  return { encrypted, sent: encrypted + legacyCalls(step) };
}
