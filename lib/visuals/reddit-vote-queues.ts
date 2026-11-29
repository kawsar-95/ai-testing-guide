/**
 * The data behind the Reddit vote-queue visual (components/visuals/RedditVoteQueuesStage.tsx).
 *
 * From the page (2017 talk): votes go through a job queue and are applied under a lock. In
 * mid-2012 the vote queues backed up and scores caught up hours later. More processors made it
 * worse. The fix: queue = board ID mod 10 (10 queues), same total processors, fewer processors
 * fight for one lock. By late 2012 the slowest 1 % (p99) of votes were slow again, because a
 * list of all links to one domain crosses the board partitions. The later fix splits each vote
 * job into smaller messages, each on its own partition.
 *
 * EXAMPLE NUMBERS (not on the page): 20 processors at first, 30 after "add more processors",
 * and 12 minutes of score lag for every processor that fights for the same lock (a linear
 * model). The chips and the stage take every number from here.
 */

export const PAGE_QUEUES = 10;
export const MIN_QUEUES = 1;
export const MAX_QUEUES = 10;
/** Example: processors at the start. */
export const PROCESSORS_BASE = 20;
/** Example: processors after the team adds more. */
export const PROCESSORS_MORE = 30;
/** Example: minutes of score lag for each processor that fights for one lock. */
export const MIN_PER_CONTENDER = 12;

/** The first step (0-based) where the queue is split, and the step of the hot list. */
export const SPLIT_STEP = 3;
export const HOT_STEP = 6;
export const JOB_SPLIT_STEP = 7;

export function processorsAt(step: number): number {
  return step >= 2 ? PROCESSORS_MORE : PROCESSORS_BASE;
}

/** The queue a vote goes to: the remainder of the board ID divided by the number of queues. */
export function queueFor(boardId: number, queues: number): number {
  return boardId % queues;
}

/** How many queues exist at a step. `live` is the slider (1 to 10); before the split there is 1. */
export function effectiveQueues(step: number, live: unknown): number {
  if (step < SPLIT_STEP) return 1;
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : PAGE_QUEUES;
  return Math.max(MIN_QUEUES, Math.min(MAX_QUEUES, n));
}

/** Processors that fight for one lock: all processors divided by the queues. */
export function contenders(processors: number, queues: number): number {
  return processors / queues;
}

/** How the processors sit in the queues: the first lanes get the remainder. */
export function perLane(processors: number, queues: number): readonly number[] {
  const base = Math.floor(processors / queues);
  const extra = processors % queues;
  return Array.from({ length: queues }, (_, i) => base + (i < extra ? 1 : 0));
}

export function fightersAt(step: number, live: unknown): number {
  return contenders(processorsAt(step), effectiveQueues(step, live));
}

/** Typical score lag in minutes (example, linear in the fighters for one lock). */
export function lagMin(step: number, live: unknown): number {
  return Math.round(fightersAt(step, live) * MIN_PER_CONTENDER);
}

/**
 * The slowest 1 % (p99). Once the domain list shows up (step 6), those jobs wait on a lock that
 * every queue shares, so all processors fight for it. After the job split (step 7) each piece
 * sits on its own partition again.
 */
export function p99Min(step: number, live: unknown): number {
  if (step < HOT_STEP) return lagMin(step, live);
  if (step === HOT_STEP) return Math.round(processorsAt(step) * MIN_PER_CONTENDER);
  return lagMin(step, live);
}

/** Scores are fresh when the lag is one hour or less (example threshold). */
export function isFresh(step: number, live: unknown): boolean {
  return lagMin(step, live) <= 60;
}

/** 36 -> "36 min", 360 -> "6 h". */
export function formatMinutes(minutes: number): string {
  if (minutes < 120) return `${minutes} min`;
  const h = Math.round((minutes / 60) * 10) / 10;
  return `${h} h`;
}

export function formatCount(n: number): string {
  return `${Math.round(n * 10) / 10}`;
}
