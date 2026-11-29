/**
 * The data behind the "Four ways to start a run" visual (components/visuals/AiAgentsTriggerStage.tsx).
 *
 * The page names four triggers: a person (an `@claude` comment), an event (a pull request, with a
 * `paths` filter), a schedule (cron, in UTC) and another agent. Rules from the page:
 *  - an event starts a run only if it matches AND (the paths filter is empty OR at least one
 *    changed file matches);
 *  - on issue and pull request events the action runs only if the person has write access;
 *    a schedule has no author, so it skips that check;
 *  - bot actors are refused unless they are in `allowed_bots`;
 *  - scheduled runs can start late when GitHub is busy.
 * EXAMPLE NUMBERS (not on the page): the changed files of the pull request (2 of 3 match, or 0 of 2)
 * and the 5-minute delay. The chips and the stage take every number from here.
 */

export type Mode = "tests" | "docs";
export type Source = "person" | "event" | "schedule" | "parent" | "bot";
export type Status = "pending" | "started" | "skipped" | "refused";

/** The `paths` filter of the page's workflow: `tests/**`. */
export const PATHS_FILTER: readonly string[] = ["tests/"];
export const CRON = "0 6 * * 1-5";
export const CRON_UTC = "06:00";
/** Example number: how late a busy GitHub starts the scheduled run. */
export const EXAMPLE_LATE_MIN = 5;
export const LATE_UTC = "06:05";
/** The number of triggers on the page. */
export const TRIGGER_COUNT = 4;

/** Example changed files of one pull request, for each toggle value. */
export const PR_FILES: Readonly<Record<Mode, readonly string[]>> = {
  tests: ["tests/login.spec.ts", "tests/cart.spec.ts", "docs/guide.md"],
  docs: ["docs/guide.md", "docs/faq.md"],
};

/** The first input each trigger gives (the page: request, facts about the event, saved prompt, task). */
export const FIRST_INPUT: Readonly<Record<Source, "request" | "event facts" | "saved prompt" | "task">> = {
  person: "request",
  event: "event facts",
  schedule: "saved prompt",
  parent: "task",
  bot: "request",
};

/** Does a changed file match the filter? */
export function fileMatches(file: string, filter: readonly string[] = PATHS_FILTER): boolean {
  return filter.some((prefix) => file.startsWith(prefix));
}

export function matchCount(mode: Mode, filter: readonly string[] = PATHS_FILTER): number {
  return PR_FILES[mode].filter((f) => fileMatches(f, filter)).length;
}

export function changedCount(mode: Mode): number {
  return PR_FILES[mode].length;
}

/** The page's rule: the event matches AND (no filter OR at least one changed file matches). */
export function eventStarts(eventMatches: boolean, filter: readonly string[], files: readonly string[]): boolean {
  return eventMatches && (filter.length === 0 || files.some((f) => fileMatches(f, filter)));
}

/** The actor check. A person needs write access, a schedule has no author, a bot is refused unless allowed. */
export function actorAllowed(kind: "person" | "schedule" | "bot", hasWrite: boolean, allowedBots = false): boolean {
  if (kind === "schedule") return true;
  if (kind === "bot") return allowedBots;
  return hasWrite;
}

/** Which source the stage shows at a step (0 to 7). */
export function sourceAt(step: number): Source {
  if (step <= 1) return "person";
  if (step <= 3) return "event";
  if (step <= 5) return "schedule";
  if (step === 6) return "parent";
  return "bot";
}

/** What has happened to the run of the source shown at this step. */
export function statusAt(step: number, mode: Mode): Status {
  switch (step) {
    case 0:
    case 2:
      return "pending";
    case 3:
      return eventStarts(true, PATHS_FILTER, PR_FILES[mode]) ? "started" : "skipped";
    case 7:
      return actorAllowed("bot", true, false) ? "started" : "refused";
    default:
      return "started";
  }
}

/** Runs started so far (all four triggers tried in turn; the bot comment adds none). */
export function runsStarted(step: number, mode: Mode): number {
  let n = 0;
  if (step >= 1) n += 1;
  if (step >= 3 && eventStarts(true, PATHS_FILTER, PR_FILES[mode])) n += 1;
  if (step >= 4) n += 1;
  if (step >= 6) n += 1;
  return n;
}

/** Triggers shown so far, out of 4. */
export function triggersSeen(step: number): number {
  if (step <= 1) return 1;
  if (step <= 3) return 2;
  if (step <= 5) return 3;
  return 4;
}

/** The start time of the scheduled run, in UTC, at a step (late from step 5). */
export function startUtc(step: number): string {
  return step >= 5 ? LATE_UTC : CRON_UTC;
}

/** The first input of the run that is shown, or null when no run started. */
export function firstInputAt(step: number, mode: Mode): string | null {
  const status = statusAt(step, mode);
  if (status === "skipped" || status === "refused") return null;
  return FIRST_INPUT[sourceAt(step)];
}
