/**
 * The data behind the LangChain retries visual (components/visuals/UsingLangchainRetriesStage.tsx).
 *
 * The page says: most chat model integrations retry failed calls with exponential backoff, up to
 * 6 times by default (max_retries=6). They retry network errors, 429 and 5xx, but not 401 or 404.
 * EXAMPLE NUMBERS (not on the page): the first wait is 1 s and each wait doubles (no jitter, no
 * cap). The real wait times depend on the integration. The chips and the stage take every number
 * from these rules.
 */

export type ErrorKind = "429" | "5xx" | "401";

/** The default of the page: max_retries=6. */
export const MAX_RETRIES = 6;
/** The first call plus the retries. */
export const MAX_ATTEMPTS = MAX_RETRIES + 1;
/** Example: the wait before the first retry, in seconds. */
export const BASE_WAIT_S = 1;
/** The most failures the control offers. One more than the retries can cover. */
export const MAX_FAILURES = MAX_RETRIES + 1;
export const DEFAULT_FAILURES = 3;

/** The page: network errors, 429 and 5xx are retried. 401 (and 404) are not. */
export function isRetryable(kind: ErrorKind): boolean {
  return kind !== "401";
}

/** Example wait, in seconds, before retry number n (1 to 6): base x 2^(n-1). */
export function waitBefore(retry: number): number {
  return BASE_WAIT_S * 2 ** (retry - 1);
}

export type Attempt = { n: number; code: ErrorKind | "ok"; waitS: number; startS: number };
export type Plan = { attempts: readonly Attempt[]; result: "ok" | "raised" };

/** All attempts of one call that fails `failures` times with `kind`, then (if allowed) succeeds. */
export function planFor(kind: ErrorKind, failures: number): Plan {
  const attempts: Attempt[] = [];
  let clock = 0;
  for (let n = 1; n <= MAX_ATTEMPTS; n++) {
    const waitS = n === 1 ? 0 : waitBefore(n - 1);
    clock += waitS;
    const code: Attempt["code"] = n <= failures ? kind : "ok";
    attempts.push({ n, code, waitS, startS: clock });
    if (code === "ok") return { attempts, result: "ok" };
    if (!isRetryable(kind)) return { attempts, result: "raised" };
  }
  return { attempts, result: "raised" };
}

export function totalWait(plan: Plan, shown = plan.attempts.length): number {
  return plan.attempts.slice(0, shown).reduce((sum, a) => sum + a.waitS, 0);
}

/** Which error the provider sends at a step of the visual. */
export function kindAt(step: number): ErrorKind {
  return step === 4 ? "5xx" : step === 5 ? "401" : "429";
}

/** The failures a step uses. Steps 1 to 5 show a failure at least once. Step 6 always fails. */
export function failuresAt(step: number, raw: number): number {
  const f = Math.max(0, Math.min(MAX_FAILURES, Math.round(raw)));
  if (step === 0) return f;
  if (step >= 6) return MAX_FAILURES;
  return Math.max(1, f);
}

export type Scene = {
  kind: ErrorKind;
  failures: number;
  plan: Plan;
  /** How many attempts are on the time line at this step. */
  shown: number;
  /** True while the first call has been sent and no answer came yet. */
  pending: boolean;
  /** The final result, once the whole plan is shown. */
  result: "ok" | "raised" | null;
  retries: number;
  waitS: number;
  last: Attempt | null;
};

export function sceneFor(step: number, raw: number): Scene {
  const kind = kindAt(step);
  const failures = failuresAt(step, raw);
  const plan = planFor(kind, failures);
  const byStep = [1, 1, 2, plan.attempts.length, plan.attempts.length, plan.attempts.length, plan.attempts.length];
  const shown = Math.min(byStep[Math.max(0, Math.min(step, 6))] ?? plan.attempts.length, plan.attempts.length);
  const pending = step === 0;
  const done = !pending && shown === plan.attempts.length;
  return {
    kind,
    failures,
    plan,
    shown,
    pending,
    result: done ? plan.result : null,
    retries: shown - 1,
    waitS: totalWait(plan, shown),
    last: pending ? null : (plan.attempts[shown - 1] ?? null),
  };
}
