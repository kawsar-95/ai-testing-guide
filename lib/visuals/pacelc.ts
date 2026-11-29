/**
 * The data behind the PACELC visual (components/visuals/PacelcStage.tsx).
 *
 * The page gives one rule: with N replicas, W nodes take part in a write and R nodes take part
 * in a read. If R + W is more than N, consistency can be kept. If R + W is N or less,
 * inconsistent reads are possible. A synchronous write waits for the slowest replica, more so
 * over a wide area network. An asynchronous write counts as done before it is copied.
 *
 * EXAMPLE NUMBERS (not on the page): three replicas, and the time for a copy to reach each of
 * them: 5, 20 and 40 ms on a local network. Over a wide area network the third one takes 120 ms.
 * The chips and the stage take every number from these rules.
 */

/** Example: the number of replicas the visual shows once copies are added. */
export const N_REPLICAS = 3;
/** Example: ms for a copy to reach each replica, nearest first, on a local network. */
export const LOCAL_MS: readonly number[] = [5, 20, 40];
/** Example: the same replicas when the third one is far away (a wide area network). */
export const WAN_MS: readonly number[] = [5, 20, 120];
/** The longest time the write-wait bar can show. */
export const MAX_BAR_MS = 120;

export const DEFAULT_W = 2;
export const DEFAULT_R = 2;

/** The step at which the quorum sliders first work, and the last step (they work there too). */
export const QUORUM_STEP = 4;
export const WAN_STEP = 6;

export type Live = { w: number; r: number };

function clamp(value: number, max: number): number {
  const n = Math.round(Number.isFinite(value) ? value : 1);
  return Math.max(1, Math.min(max, n));
}

/** Reads the value of the stage's sliders. Anything else gives the defaults (W 2, R 2). */
export function parseLive(live: unknown): Live {
  if (typeof live === "object" && live !== null) {
    const o = live as Record<string, unknown>;
    if (typeof o.w === "number" && typeof o.r === "number") {
      return { w: clamp(o.w, N_REPLICAS), r: clamp(o.r, N_REPLICAS) };
    }
  }
  return { w: DEFAULT_W, r: DEFAULT_R };
}

/** The page's rule: consistency can be kept only if R + W is more than N. */
export function isConsistent(n: number, r: number, w: number): boolean {
  return r + w > n;
}

/** Copy times for the first n replicas. */
export function latencies(wan: boolean, n: number = N_REPLICAS): readonly number[] {
  return (wan ? WAN_MS : LOCAL_MS).slice(0, n);
}

/** The write is done when W replicas have answered: the time of the W-th fastest one. */
export function writeWaitMs(w: number, wan: boolean, n: number = N_REPLICAS): number {
  const sorted = [...latencies(wan, n)].sort((a, b) => a - b);
  return sorted[Math.max(1, Math.min(w, sorted.length)) - 1] ?? 0;
}

export type Scene = {
  n: number;
  w: number;
  r: number;
  wan: boolean;
  /** The sliders work at this step. */
  free: boolean;
  consistent: boolean;
  waitMs: number;
};

/**
 * What a step shows. Steps 0 and 1 have no quorum yet. Step 2 is synchronous (W = N), step 3 is
 * asynchronous (W = 1) and step 5 is the boundary R + W = N (W 2, R 1). Steps 4 and 6 follow the sliders.
 */
export function sceneFor(step: number, live: unknown): Scene {
  const s = Math.max(0, Math.min(step, WAN_STEP));
  const free = s === QUORUM_STEP || s === WAN_STEP;
  const l = parseLive(live);
  const n = s === 0 ? 1 : N_REPLICAS;
  let w = 1;
  let r = 1;
  if (s === 2) w = N_REPLICAS;
  else if (s === 5) w = 2;
  else if (free) {
    w = l.w;
    r = l.r;
  }
  const wan = s === WAN_STEP;
  return { n, w, r, wan, free, consistent: isConsistent(n, r, w), waitMs: writeWaitMs(w, wan, n) };
}

/** Replicas (0-based) that have the new value when the write is acknowledged: the W fastest. */
export function updatedCount(w: number, n: number = N_REPLICAS): number {
  return Math.min(w, n);
}

/** Worst case for a read: the R replicas that were updated last. Returns their 0-based indexes. */
export function readSet(r: number, n: number = N_REPLICAS): readonly number[] {
  const out: number[] = [];
  for (let i = Math.max(0, n - r); i < n; i++) out.push(i);
  return out;
}
