/**
 * The data behind the IP addresses visual (components/visuals/IpAddressesStage.tsx).
 *
 * The page shows a packet from a test runner at 10.0.1.15 through three routers to a web server
 * at 203.0.113.20. Each router lowers the TTL (the Hop Limit in IPv6); the packet is destroyed
 * when it reaches zero. The sender sets the TTL. The page's numbers (64, then 63, 62, 61) are
 * examples. EXAMPLE NUMBERS (not on the page): the slider range 1 to 64, and the lost packet that
 * goes round between router 2 and router 3 in the last two steps (a made-up loop, to show why the
 * counter stops a lost packet from travelling forever). Stage and chips take every number from here.
 */

export const SENDER_IP = "10.0.1.15";
export const SERVER_IP = "203.0.113.20";
/** Routers between the sender and the web server. */
export const ROUTERS = 3;
/** The page's example start value (63, 62, 61 after the three routers). */
export const DEFAULT_TTL = 64;
export const TTL_MIN = 1;
export const TTL_MAX = 64;
/** Example: in the lost-packet step the packet has been forwarded this many times (at most). */
export const LOOP_SEEN = 6;

/** Places on the stage: 0 sender, 1 to 3 the routers, 4 the web server. */
export type Place = 0 | 1 | 2 | 3 | 4;

export function clampTtl(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TTL;
  return Math.max(TTL_MIN, Math.min(TTL_MAX, Math.round(value)));
}

/** The TTL after the packet has passed n routers. It never goes below zero. */
export function ttlAfter(ttl0: number, n: number): number {
  return Math.max(0, ttl0 - n);
}

/** The packet reaches the web server only when the TTL is still above zero after all the routers. */
export function reachesServer(ttl0: number): boolean {
  return ttl0 > ROUTERS;
}

/** The router that destroys the packet on the normal path (1 to 3), or null when it gets through. */
export function dropRouter(ttl0: number): number | null {
  return ttl0 <= ROUTERS ? ttl0 : null;
}

/** Where a packet that goes round between router 2 and router 3 is after k forwards. */
export function loopPlace(k: number): Place {
  if (k <= 2) return Math.max(0, k) as Place;
  return k % 2 === 1 ? 3 : 2;
}

/** The forwards of the lost packet shown at a step (step 5 shows a few, step 6 shows all of them). */
export function loopForwards(step: number, ttl0: number): number {
  return step >= 6 ? ttl0 : Math.min(LOOP_SEEN, ttl0);
}

export type Outcome = "travelling" | "delivered" | "dropped";

export type Scene = {
  mode: "path" | "loop";
  /** Where the packet is. */
  at: Place;
  /** Forwards so far: routers passed on the path, or the count of forwards in the loop. */
  forwards: number;
  /** The TTL the packet carries now. */
  ttl: number;
  outcome: Outcome;
};

/** What the stage shows at a step (0 to 6) for a start TTL. Steps 0 to 4 are the normal path, 5 and 6 the loop. */
export function sceneFor(step: number, rawTtl: number): Scene {
  const ttl0 = clampTtl(rawTtl);
  const s = Math.max(0, Math.min(step, 6));
  if (s >= 5) {
    const k = loopForwards(s, ttl0);
    const ttl = ttlAfter(ttl0, k);
    return { mode: "loop", at: loopPlace(k), forwards: k, ttl, outcome: ttl === 0 ? "dropped" : "travelling" };
  }
  const drop = dropRouter(ttl0);
  if (drop !== null && s >= drop) {
    return { mode: "path", at: drop as Place, forwards: drop, ttl: 0, outcome: "dropped" };
  }
  const at = s as Place;
  const n = Math.min(s, ROUTERS);
  return { mode: "path", at, forwards: n, ttl: ttlAfter(ttl0, n), outcome: s >= 4 ? "delivered" : "travelling" };
}
