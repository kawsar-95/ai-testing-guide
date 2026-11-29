/**
 * The data behind the "Where the 9 seconds go" visual (components/visuals/AiLatencyOptimizationStage.tsx).
 *
 * From the page: a 6,000-token handbook, a 9 second wait, Message Batches API at 50 % lower cost,
 * most batches within 1 hour and at most 24 hours, a cache entry of 5 minutes.
 * EXAMPLE NUMBERS (not on the page): the split of the 9 seconds (screen 1 s, read 3 s, write 5 s),
 * the cached read of 1 s, and the first piece of the answer (0.5 s). The page does not give them.
 */

export const HANDBOOK_TOKENS = 6000;
export const BATCH_DISCOUNT_PCT = 50;
export const BATCH_TYPICAL_HOURS = 1;
export const BATCH_MAX_HOURS = 24;
export const CACHE_MINUTES = 5;

/** Example seconds. Screen 1 + read 3 + write 5 = the page's 9 seconds. */
export const SCREEN_S = 1;
export const READ_S = 3;
export const READ_CACHED_S = 1;
export const WRITE_S = 5;
export const FIRST_PIECE_S = 0.5;

export type Flags = { stream: boolean; cache: boolean; parallel: boolean };
export const ALL_ON: Flags = { stream: true, cache: true, parallel: true };

/** Step numbers of the visual. */
export const STEP = { baseline: 0, stream: 1, cache: 2, parallel: 3, flagged: 4, batch: 5, miss: 6 } as const;

/** Reads the value that the switches send. Anything else means all switches on. */
export function parseLive(live: unknown): Flags {
  if (live && typeof live === "object") {
    const o = live as Record<string, unknown>;
    return {
      stream: typeof o.stream === "boolean" ? o.stream : true,
      cache: typeof o.cache === "boolean" ? o.cache : true,
      parallel: typeof o.parallel === "boolean" ? o.parallel : true,
    };
  }
  return ALL_ON;
}

/** A switch counts only from the step that introduces it. */
export function effective(step: number, live: unknown): Flags {
  const f = parseLive(live);
  return { stream: f.stream && step >= STEP.stream, cache: f.cache && step >= STEP.cache, parallel: f.parallel && step >= STEP.parallel };
}

export type CacheState = "none" | "off" | "hit" | "miss";

/** Step 6 puts the question before the handbook: the prefix changes, so the cache misses. */
export function cacheState(step: number, live: unknown): CacheState {
  if (step < STEP.cache) return "none";
  if (!effective(step, live).cache) return "off";
  return step === STEP.miss ? "miss" : "hit";
}

export function readSeconds(step: number, live: unknown): number {
  return cacheState(step, live) === "hit" ? READ_CACHED_S : READ_S;
}

export function cachedTokens(step: number, live: unknown): number {
  return cacheState(step, live) === "hit" ? HANDBOOK_TOKENS : 0;
}

export function isFlagged(step: number): boolean {
  return step === STEP.flagged;
}

export type SegmentId = "screen" | "read" | "write";
/** `start`..`end` is the planned bar; `doneEnd` is where the work really stopped (less than end if cancelled). */
export type Segment = { id: SegmentId; start: number; end: number; doneEnd: number };

export function segments(step: number, live: unknown): readonly Segment[] {
  const f = effective(step, live);
  const read = readSeconds(step, live);
  const readStart = f.parallel ? 0 : SCREEN_S;
  const readEnd = readStart + read;
  const writeEnd = readEnd + WRITE_S;
  const plan: Segment[] = [
    { id: "screen", start: 0, end: SCREEN_S, doneEnd: SCREEN_S },
    { id: "read", start: readStart, end: readEnd, doneEnd: readEnd },
    { id: "write", start: readEnd, end: writeEnd, doneEnd: writeEnd },
  ];
  if (!isFlagged(step)) return plan;
  // The screen flags the question at the end of the screen segment: later work is cancelled.
  return plan.map((s) => (s.id === "screen" ? s : { ...s, doneEnd: Math.min(s.end, Math.max(s.start, SCREEN_S)) }));
}

/** When the whole answer is done (or, if flagged, when the block is shown). */
export function totalSeconds(step: number, live: unknown): number {
  if (isFlagged(step)) return SCREEN_S;
  return Math.max(...segments(step, live).map((s) => s.end));
}

/** When the user first sees text. Without streaming it is the end. A required check (screen) must be done first. */
export function firstTextSeconds(step: number, live: unknown): number {
  if (isFlagged(step)) return SCREEN_S;
  const f = effective(step, live);
  if (!f.stream) return totalSeconds(step, live);
  const read = segments(step, live).find((s) => s.id === "read");
  return Math.max(SCREEN_S, (read ? read.end : 0) + FIRST_PIECE_S);
}

/** Seconds of work started and then thrown away when the screen flags the question. */
export function wastedSeconds(step: number, live: unknown): number {
  if (!isFlagged(step) || !effective(step, live).parallel) return 0;
  return segments(step, live)
    .filter((s) => s.id !== "screen")
    .reduce((sum, s) => sum + (s.doneEnd - s.start), 0);
}

/** "9", "4.5": a number of seconds without a useless ".0". */
export function fmtS(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}
