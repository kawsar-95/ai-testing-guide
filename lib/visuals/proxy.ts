/**
 * The data behind the reverse proxy visual (components/visuals/ProxyStage.tsx).
 *
 * The page says: a reverse proxy takes requests from the Internet and passes them to app servers
 * behind it; the server sees only the address of the last proxy, so the proxy adds the client
 * address in X-Forwarded-For; if the first app server hangs, the proxy returns 504 Gateway
 * Timeout; and the tutorial advises that with one app server stopped the proxy should send users
 * to the other one, with no error page.
 *
 * Example numbers (not on the page): 10 requests, split 5 and 5 by turns (round robin).
 * The two addresses are the ones in the page's X-Forwarded-For example.
 */

/** What the proxy does when app server 1 hangs. "failover" is the tutorial advice; "wait" returns 504. */
export type Mode = "failover" | "wait";

export const MODES: readonly Mode[] = ["failover", "wait"];

/** Example: the number of student requests we count. */
export const EXAMPLE_REQUESTS = 10;

/** The step (0-based) at which app server 1 hangs. */
export const HANG_STEP = 5;

export const CLIENT_ADDRESS = "203.0.113.195";
export const PROXY_ADDRESS = "198.51.100.17";

export function toMode(live: unknown): Mode {
  return live === "wait" ? "wait" : "failover";
}

/** Has app server 1 hung at this step? */
export function hung(step: number): boolean {
  return step >= HANG_STEP;
}

/** Round robin: the proxy picks the servers in turn. Returns the requests each server gets. */
export function roundRobin(requests: number, servers: number): readonly number[] {
  const counts = new Array<number>(servers).fill(0);
  for (let i = 0; i < requests; i++) counts[i % servers] += 1;
  return counts;
}

/** Requests that app server 1 and app server 2 answer, out of the example requests. */
export function answeredBy(step: number, mode: Mode): readonly [number, number] {
  const [a, b] = roundRobin(EXAMPLE_REQUESTS, 2) as [number, number];
  if (!hung(step)) return [a, b];
  // Failover: server 2 answers all. Wait: server 2 answers only its own turns.
  return mode === "failover" ? [0, EXAMPLE_REQUESTS] : [0, b];
}

/** Student requests that end in an error page (504) out of the example requests. */
export function failedRequests(step: number, mode: Mode): number {
  if (!hung(step) || mode === "failover") return 0;
  return roundRobin(EXAMPLE_REQUESTS, 2)[0] as number;
}

/** The addresses in the X-Forwarded-For header the app server gets at a step (the client, once added). */
export function forwardedFor(step: number): readonly string[] {
  return step >= 3 ? [CLIENT_ADDRESS] : [];
}

/** The address the app server sees as the sender: the proxy, until the header is read. */
export function addressSeen(step: number): string | null {
  if (step < 2) return null;
  return step >= 3 ? CLIENT_ADDRESS : PROXY_ADDRESS;
}

/** Does the proxy answer this step from its own cache? */
export function cacheAnswers(step: number): boolean {
  return step === 4;
}

/** Does the student get a page at this step? */
export function pageLoads(step: number, mode: Mode): boolean {
  if (step < 2) return false;
  if (hung(step)) return mode === "failover";
  return true;
}
