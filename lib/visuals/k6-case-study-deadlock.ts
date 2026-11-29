/**
 * The data behind the k6 case-study visual (components/visuals/K6CaseStudyDeadlockStage.tsx).
 *
 * Every number comes from the page "Case Study: Testing a Money-Transfer API" (one local run on
 * 2026-10-09, the table "Per window"). The failed-request counts are worked out from the page's
 * rates (requests x rate, rounded): they add up to the page's 64 failures. No example numbers.
 */

export type WindowId = "w1" | "w2" | "w3" | "w4";
export type ApiId = "deposit" | "sendmoney" | "payment";

export const WINDOW_IDS: readonly WindowId[] = ["w1", "w2", "w3", "w4"];

/** The p95 limit of every API in the page's thresholds, in ms. */
export const LIMIT_MS = 1000;
export const WINDOW_SECONDS = 30;
export const TOTAL_REQUESTS = 420;
export const TRANSACTIONS = 402;
export const SETUP_REQUESTS = 18;
export const FAILED_REQUESTS = 64;
export const FLOWS_TOTAL = 13;

type Row = { api: ApiId; requests: number; p95: number; failedPct: number };

/** The page's table "Per window", row by row. */
const ROWS: Readonly<Record<WindowId, readonly Row[]>> = {
  w1: [
    { api: "sendmoney", requests: 31, p95: 259.8, failedPct: 0 },
    { api: "payment", requests: 31, p95: 291.5, failedPct: 0 },
  ],
  w2: [
    { api: "deposit", requests: 31, p95: 375.1, failedPct: 0 },
    { api: "sendmoney", requests: 31, p95: 319.5, failedPct: 12.9 },
    { api: "payment", requests: 31, p95: 273.2, failedPct: 32.26 },
  ],
  w3: [
    { api: "deposit", requests: 62, p95: 374.2, failedPct: 33.87 },
    { api: "sendmoney", requests: 31, p95: 343.3, failedPct: 35.48 },
    { api: "payment", requests: 31, p95: 375.5, failedPct: 58.06 },
  ],
  w4: [{ api: "payment", requests: 123, p95: 417.9, failedPct: 0 }],
};

/** Flows in each window (page: "Window 1 has 2 flows ... Windows 3 and 4 have 4 flows each"). */
export const FLOWS: Readonly<Record<WindowId, number>> = { w1: 2, w2: 3, w3: 4, w4: 4 };

export type WindowStats = {
  id: WindowId;
  flows: number;
  startS: number;
  endS: number;
  requests: number;
  failures: number;
  /** Failed share of the window's requests, one decimal. */
  failedPct: number;
  /** The highest p95 of the window's APIs, in ms. */
  worstP95: number;
  /** The highest failed rate of one API in the window. */
  peakPct: number;
};

export function windowStats(id: WindowId): WindowStats {
  const rows = ROWS[id];
  const requests = rows.reduce((s, r) => s + r.requests, 0);
  const failures = rows.reduce((s, r) => s + Math.round((r.requests * r.failedPct) / 100), 0);
  const index = WINDOW_IDS.indexOf(id);
  return {
    id,
    flows: FLOWS[id],
    startS: index * WINDOW_SECONDS,
    endS: (index + 1) * WINDOW_SECONDS,
    requests,
    failures,
    failedPct: Math.round((failures / requests) * 1000) / 10,
    worstP95: Math.max(...rows.map((r) => r.p95)),
    peakPct: Math.max(...rows.map((r) => r.failedPct)),
  };
}

export const WINDOWS: readonly WindowStats[] = WINDOW_IDS.map(windowStats);

/** How many windows the visual shows at a step (0 to 7). */
export function visibleCount(step: number): number {
  const byStep = [0, 1, 2, 3, 4, 4, 4, 4];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 4;
}

export function shownWindows(step: number): readonly WindowStats[] {
  return WINDOWS.slice(0, visibleCount(step));
}

export function worstP95(step: number): number {
  return Math.max(0, ...shownWindows(step).map((w) => w.worstP95));
}

export function failuresSoFar(step: number): number {
  return shownWindows(step).reduce((s, w) => s + w.failures, 0);
}

export function requestsSoFar(step: number): number {
  return shownWindows(step).reduce((s, w) => s + w.requests, 0);
}

/** The failed share of all 420 requests (setup requests included), as the page states it. */
export function failedPctOfRun(): number {
  return Math.round((FAILED_REQUESTS / TOTAL_REQUESTS) * 10000) / 100;
}

/** True when every window has a p95 under the limit: p95 alone says "pass". */
export function p95AllUnderLimit(): boolean {
  return WINDOWS.every((w) => w.worstP95 < LIMIT_MS);
}

/** Windows with failures: the ones that the failure rate exposes. */
export function failingWindows(): readonly WindowId[] {
  return WINDOWS.filter((w) => w.failures > 0).map((w) => w.id);
}

/** What the control chooses: both numbers, or the p95 only. */
export type View = "both" | "p95";

export function viewFrom(live: unknown): View {
  return live === "p95" ? "p95" : "both";
}

/** Windows where the deposits, sends and payments share a customer account (page: w2 and w3). */
export function sharesAccounts(id: WindowId): boolean {
  return id === "w2" || id === "w3";
}

/** The three possible fixes the page lists (none is applied). */
export const FIXES = 3;
