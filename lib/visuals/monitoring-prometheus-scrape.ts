/**
 * The data behind the Prometheus visual (components/visuals/MonitoringPrometheusScrapeStage.tsx).
 *
 * From the page: the scrape interval is 5 s, the alert AppHighErrorRatio fires when the error ratio is
 * above 0.2 for 15 s, AppDown fires when up is 0 for 10 s, and the practice traffic sends one good and
 * two failing requests each second (3 req/s). The histogram buckets (8, 8, 8, 9, 9, 9) and the 0.275 s
 * quantile are the numbers of the page's run.
 * Example numbers (not on the page): six scrapes are drawn, and the app stops after the fourth.
 * The chips and the stage take every number from these rules.
 */

/** The scrape_interval of the page's prometheus.yml, in seconds. */
export const INTERVAL_S = 5;
/** Requests per second in the page's practice traffic: one good and two failing. */
export const TRAFFIC_RPS = 3;
/** The page's practice traffic fails two of every three requests. */
export const DEFAULT_FAILING = 2;
/** The alert compares the error ratio with 0.2 (20 %). */
export const THRESHOLD = 0.2;
export const THRESHOLD_PCT = 20;
/** `for: 15s` of AppHighErrorRatio and `for: 10s` of AppDown, in seconds. */
export const ALERT_FOR_S = 15;
export const DOWN_FOR_S = 10;
/** Example numbers: how many scrapes the panels have room for, and how many the app answers before it stops. */
export const SLOTS = 6;
export const ANSWERED_BEFORE_STOP = 4;

/** The cumulative buckets of app_request_duration_seconds in the page's run (9 requests). */
export const BUCKETS: readonly { le: string; count: number }[] = [
  { le: "0.05", count: 8 },
  { le: "0.1", count: 8 },
  { le: "0.25", count: 8 },
  { le: "0.5", count: 9 },
  { le: "1", count: 9 },
  { le: "+Inf", count: 9 },
];
export const HIST_TOTAL = 9;
/** histogram_quantile(0.9, ...) in the page's run: 0.25 + 0.1 * 0.25. */
export const P90_S = 0.275;
/** Index of the bucket that holds the 9th request (rank 8.1 of 9). */
export const P90_BUCKET = 3;

export type AlertName = "AppHighErrorRatio" | "AppDown";
export type AlertState = "inactive" | "pending" | "firing";

/** The slider value: failing requests among each 3, as a whole number from 0 to 3. */
export function clampFailing(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_FAILING;
  return Math.max(0, Math.min(TRAFFIC_RPS, n));
}

/** Error ratio = failing rate / total rate. */
export function errorRatio(failing: number): number {
  return clampFailing(failing) / TRAFFIC_RPS;
}

export function ratioPct(failing: number): number {
  return Math.round(errorRatio(failing) * 100);
}

/** The alert compares with `>`, so a ratio of exactly 0.2 would not fire. */
export function aboveThreshold(failing: number): boolean {
  return errorRatio(failing) > THRESHOLD;
}

/** How many scrapes the stage has drawn at a step (0 to 7). */
export function samplesAt(step: number): number {
  const byStep = [0, 2, SLOTS, SLOTS, SLOTS, SLOTS, SLOTS, SLOTS];
  return byStep[Math.max(0, Math.min(step, 7))] ?? SLOTS;
}

/** How many of those scrapes got an answer. When the app stops (step 7) the last scrapes fail. */
export function answeredAt(step: number): number {
  return step >= 7 ? ANSWERED_BEFORE_STOP : samplesAt(step);
}

/** The counter app_requests_total after k scrapes: it only goes up. */
export function counterAt(k: number): number {
  return TRAFFIC_RPS * INTERVAL_S * k;
}

export function counterTotal(step: number): number {
  return counterAt(answeredAt(step));
}

/** rate = (c2 - c1) / dt, between scrape k-1 and scrape k (k from 2). */
export function rateAt(k: number): number {
  return (counterAt(k) - counterAt(k - 1)) / INTERVAL_S;
}

/** The value of up for each scrape drawn at a step. */
export function upSeries(step: number): readonly (0 | 1)[] {
  const n = samplesAt(step);
  return Array.from({ length: n }, (_, i) => (i < answeredAt(step) ? 1 : 0));
}

/** The latest up value, or null before the first scrape. */
export function upNow(step: number): 0 | 1 | null {
  const s = upSeries(step);
  return s.length === 0 ? null : (s[s.length - 1] as 0 | 1);
}

/** What the Alertmanager side shows at a step, for a slider value. */
export function alertView(step: number, failing: number): { name: AlertName | null; state: AlertState } {
  if (step >= 7) return { name: "AppDown", state: "firing" };
  if (step < 5) return { name: null, state: "inactive" };
  if (!aboveThreshold(failing)) return { name: "AppHighErrorRatio", state: "inactive" };
  return { name: "AppHighErrorRatio", state: step >= 6 ? "firing" : "pending" };
}

/** Which panel the right-hand chart shows at a step. */
export type Panel = "none" | "rate" | "histogram" | "ratio" | "up";
export function panelAt(step: number): Panel {
  if (step < 3) return "none";
  if (step === 3) return "rate";
  if (step === 4) return "histogram";
  if (step <= 6) return "ratio";
  return "up";
}
