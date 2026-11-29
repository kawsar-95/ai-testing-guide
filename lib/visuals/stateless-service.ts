/**
 * The data behind the stateless-service visual (components/visuals/StatelessServiceStage.tsx).
 *
 * The page's story: a student logs in through App Server 1, the next request goes to App Server 2.
 * If the session is only in the memory of Server 1, Server 2 does not know the student. With the
 * session in Redis, or with a JWT, Server 2 accepts the request. The page gives no counts.
 *
 * EXAMPLE NUMBERS (not on the page): two app servers (the page names Server 1 and Server 2), an even
 * spread of requests (so "1 of 2" under memory), user id 42 (the page's JWT claim example), and a
 * token life of 15 minutes (the page only says a JWT can have an `exp` time).
 */

export type Mode = "memory" | "redis" | "jwt";

export const MODES: readonly Mode[] = ["memory", "redis", "jwt"];

/** Example: the number of app servers behind the load balancer. */
export const SERVERS = 2;
/** The user id in the page's claim example ("this is user 42"). */
export const SESSION_USER = 42;
/** Example token life in minutes. The page only says a JWT can carry an expiry time (`exp`). */
export const JWT_EXP_MIN = 15;

export function asMode(live: unknown): Mode {
  return live === "redis" || live === "jwt" || live === "memory" ? live : "memory";
}

/** Where the login state lives. */
export function holder(mode: Mode): "server1" | "redis" | "token" {
  return mode === "memory" ? "server1" : mode === "redis" ? "redis" : "token";
}

/** The app servers that are running at a step. Step 4 replaces (removes) Server 1. */
export function serversUp(step: number): readonly number[] {
  return step >= 4 ? [2] : [1, 2];
}

/** Can this server answer a logged-in request? Only Server 1 can, when the session is in its memory. */
export function canAnswer(mode: Mode, server: number): boolean {
  return mode === "memory" ? server === 1 : true;
}

/** How many of the running servers can answer a logged-in request at a step. */
export function answering(mode: Mode, step: number): number {
  return serversUp(step).filter((s) => canAnswer(mode, s)).length;
}

/** The share of requests that stay logged in, if requests spread evenly (example). */
export function loggedInPct(mode: Mode, step: number): number {
  const up = serversUp(step).length;
  return Math.round((answering(mode, step) / up) * 100);
}

export type Outcome = "accepted" | "logged-out" | "rejected";

/** What the user gets from the request of a step: steps 3 and 4 send the cookie or token to Server 2. */
export function outcome(mode: Mode, step: number): Outcome | null {
  if (step === 3 || step === 4) return canAnswer(mode, 2) ? "accepted" : "logged-out";
  if (step === 5) return "rejected";
  return null;
}

/** Does the browser's request reach Server 2 at this step? */
export function reachesServer2(step: number): boolean {
  return step >= 2;
}
