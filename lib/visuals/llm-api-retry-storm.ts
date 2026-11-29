/**
 * The data behind the "429 and the retry storm" visual (components/visuals/LlmApiRetryStormStage.tsx).
 *
 * From the page (Testing LLM APIs): the retry rules for 400, 401, 429, 500, 504 and 529; "a naive
 * retry loop turns one 429 into fifty requests in a second"; the client timeout should be shorter
 * than the provider timeout; a cut stream has no end marker.
 *
 * EXAMPLE NUMBERS (not on the page): the backoff waits 1 s, 2 s, 4 s (doubling), the limit of 3
 * retries, and the timeouts of 30 s (client) and 60 s (provider). The page says only "backoff".
 * The stage and the chips take every number from here.
 */

export type RetryStyle = "naive" | "backoff";

export type StatusCode = 400 | 401 | 429 | 500 | 504 | 529;

/** The status codes of the page's table, with its retry rule. */
export const STATUS_CODES: readonly { code: StatusCode; retry: boolean }[] = [
  { code: 400, retry: false },
  { code: 401, retry: false },
  { code: 429, retry: true },
  { code: 500, retry: true },
  { code: 504, retry: true },
  { code: 529, retry: true },
];

export function isRetryable(code: number): boolean {
  return STATUS_CODES.find((s) => s.code === code)?.retry ?? false;
}

/** The page's number: a naive loop sends this many requests in one second. */
export const NAIVE_REQUESTS = 50;
/** Example: how many retries the backoff loop makes. */
export const BACKOFF_RETRIES = 3;
/** Example: the timeouts, in seconds. The client's is the shorter one. */
export const CLIENT_TIMEOUT_S = 30;
export const PROVIDER_TIMEOUT_S = 60;
/** The span of the time line of the stage, in seconds. */
export const TIMELINE_S = 8;

/** Example: retry k (1, 2, 3 ...) waits 2^(k-1) seconds. */
export function backoffWait(k: number): number {
  return 2 ** (k - 1);
}

/** When each request is sent, in seconds after the first one. Naive: all at once. */
export function sentTimes(style: RetryStyle): readonly number[] {
  if (style === "naive") return Array.from({ length: NAIVE_REQUESTS }, () => 0);
  const times = [0];
  for (let k = 1; k <= BACKOFF_RETRIES; k++) times.push(times[k - 1] + backoffWait(k));
  return times;
}

/** 1 + retries. */
export function totalRequests(style: RetryStyle): number {
  return sentTimes(style).length;
}

export function requestsInFirstSecond(style: RetryStyle): number {
  return sentTimes(style).filter((t) => t < 1).length;
}

/** The seconds the pill of the stage says the requests are spread over. */
export function windowSeconds(style: RetryStyle): number {
  return style === "naive" ? 1 : Math.max(...sentTimes(style));
}

/** The wait before the first retry. */
export function firstWait(style: RetryStyle): number {
  return style === "naive" ? 0 : backoffWait(1);
}

/** The waits of the backoff loop, in order. */
export function backoffWaits(): readonly number[] {
  return Array.from({ length: BACKOFF_RETRIES }, (_, i) => backoffWait(i + 1));
}

/** The status the call shows at a step of the visual (0 to 6). */
export function statusFor(step: number): string {
  if (step <= 0) return "200";
  if (step === 1) return "400 / 401";
  if (step <= 4) return "429";
  if (step === 5) return "200";
  return "504";
}

/** The codes of the table that light up at a step. */
export function litCodes(step: number): readonly StatusCode[] {
  if (step === 1) return [400, 401];
  if (step >= 2 && step <= 4) return [429];
  if (step >= 6) return [504];
  return [];
}

/** Which panel the lower half of the stage shows at a step. */
export function panelFor(step: number): "requests" | "stream" | "timeouts" {
  if (step === 5) return "stream";
  if (step >= 6) return "timeouts";
  return "requests";
}

/** How many requests the app has sent by a step. One until the retry loop starts at step 3. */
export function requestsAt(step: number, style: RetryStyle): number {
  return step >= 3 && step <= 4 ? totalRequests(style) : step >= 5 ? totalRequests(style) : 1;
}

export function requestsInFirstSecondAt(step: number, style: RetryStyle): number {
  return step >= 3 ? requestsInFirstSecond(style) : 1;
}

/** The events of the cut stream of step 5: two arrive, then the network drops, then no end marker. */
export const STREAM_EVENTS: readonly string[] = ["A", "B"];
