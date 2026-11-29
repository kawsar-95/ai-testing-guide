/**
 * The data behind the "await pauses, then continues" visual
 * (components/visuals/JavascriptAsyncAwaitStage.tsx).
 *
 * The page's script is `getEcho(course)`: an async function with try { await fetch; throw on
 * !response.ok; await response.json(); return body.args.course } catch { log; throw again }.
 * An async function always returns a promise; await suspends until it is fulfilled or rejected;
 * catch runs only when try throws; finally always runs. A missing await at the call site leaves
 * the caller with the promise itself.
 * Example numbers (not on the page): the status codes 200 and 500.
 */

export const COURSE = "sdet";
/** Example status codes (the page only says `HTTP ${status}`). */
export const HTTP_OK = 200;
export const HTTP_FAIL = 500;

export type Live = { ok: boolean; awaited: boolean };
export const DEFAULT_LIVE: Live = { ok: true, awaited: true };

export type PromiseState = "none" | "pending" | "fulfilled" | "rejected";
export type BlockName = "try" | "catch" | "finally";
export const BLOCKS: readonly BlockName[] = ["try", "catch", "finally"];
export const BLOCKS_TOTAL = BLOCKS.length;

/** The step where getEcho settles its promise (return or throw again). */
export const SETTLE_STEP = 4;
/** The step where the `finally` block runs. */
export const FINALLY_STEP = 5;

/** Reads the value of the stage's two switches; anything else gives the defaults. */
export function parseLive(live: unknown): Live {
  if (typeof live === "object" && live !== null) {
    const o = live as { ok?: unknown; awaited?: unknown };
    return { ok: typeof o.ok === "boolean" ? o.ok : true, awaited: typeof o.awaited === "boolean" ? o.awaited : true };
  }
  return DEFAULT_LIVE;
}

/** The state of the promise that getEcho returns. */
export function promiseState(step: number, ok: boolean): PromiseState {
  if (step < 1) return "none";
  if (step < SETTLE_STEP) return "pending";
  return ok ? "fulfilled" : "rejected";
}

/** The HTTP status of the reply, from step 3 on. */
export function status(ok: boolean): number {
  return ok ? HTTP_OK : HTTP_FAIL;
}

/** The step where the caller has something in hand: with await when the promise settles, without await at once. */
export function callerStep(awaited: boolean): number {
  return awaited ? SETTLE_STEP : 1;
}

/** What the caller holds: null (nothing yet), "Promise" (no await), the course, or "error". */
export function callerValue(step: number, live: Live): string | null {
  if (step < callerStep(live.awaited)) return null;
  if (!live.awaited) return "Promise";
  return live.ok ? COURSE : "error";
}

/** Did this block run by this step? try runs first; catch only when try throws. */
export function blockRan(name: BlockName, step: number, ok: boolean): boolean {
  if (name === "try") return step >= 1;
  if (name === "catch") return !ok && step >= SETTLE_STEP;
  return step >= FINALLY_STEP;
}

export function blocksRun(step: number, ok: boolean): number {
  return BLOCKS.filter((b) => blockRan(b, step, ok)).length;
}
