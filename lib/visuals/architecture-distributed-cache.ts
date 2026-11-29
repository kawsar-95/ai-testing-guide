/**
 * The data behind the distributed cache visual (components/visuals/ArchitectureDistributedCacheStage.tsx).
 *
 * The page's example: an LMS with OTP login. The app stores the code in Redis as `otp:<phone>`
 * with a TTL of 2 minutes (SET otp:8801700000000 482913 EX 120). The load balancer can send the
 * verify request to App Server 1, 2, or 3. The three servers come from the page.
 * "1 of 3 with a local cache" is derived: each server has its own copy, only server 1 made the
 * code, and the load balancer spreads the verify requests evenly (example numbers, not measured).
 */

export type Mode = "local" | "shared";

export const SERVERS = 3;
/** The TTL of the page's example, in seconds (EX 120 = 2 minutes). */
export const TTL_SECONDS = 120;
/** The OTP of the page's example. */
export const CODE = "482913";
export const LAST_STEP = 5;

/** The mode shown at a step. `live` is the switch. The Redis-down step always uses Redis. */
export function modeAt(step: number, live: unknown): Mode {
  if (step >= LAST_STEP) return "shared";
  return live === "shared" ? "shared" : "local";
}

export function redisDown(step: number): boolean {
  return step >= LAST_STEP;
}

/** The servers that get a request at a step (1, 2, 3). */
export function activeServers(step: number): readonly number[] {
  if (step <= 1) return [1];
  if (step === 2) return [2];
  return [1, 2, 3];
}

/** The servers that try a verify at a step. */
export function verifyTargets(step: number): readonly number[] {
  if (step < 2) return [];
  if (step === 2) return [2];
  return [1, 2, 3];
}

/** How many servers can see the OTP at a step. */
export function serversWithOtp(step: number, mode: Mode): number {
  if (step < 1 || step >= 4) return 0;
  return mode === "shared" ? SERVERS : 1;
}

/** Does the verify on this server pass at this step? */
export function verifyOk(step: number, mode: Mode, server: number): boolean {
  if (step < 2 || step >= 4) return false;
  if (mode === "shared") return true;
  return server === 1;
}

/** How many verifies pass (of the ones tried). */
export function verifyPassed(step: number, mode: Mode): number {
  return verifyTargets(step).filter((s) => verifyOk(step, mode, s)).length;
}

/** The TTL left on the key: null before the code is stored. */
export function ttlLeft(step: number): number | null {
  if (step < 1) return null;
  return step < 4 ? TTL_SECONDS : 0;
}

/** Does the app server talk to Redis (shared mode) at this step? */
export function redisTraffic(step: number, mode: Mode): readonly number[] {
  if (mode !== "shared" || step < 1 || step >= LAST_STEP) return [];
  return step === 1 ? [1] : activeServers(step);
}
