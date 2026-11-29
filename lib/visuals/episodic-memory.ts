/**
 * The data behind the episodic-memory visual (components/visuals/EpisodicMemoryStage.tsx).
 *
 * The page names three parts of a retrieval score: relevance, recency (an exponential decay)
 * and importance (an integer from the language model). It gives no numbers.
 * EXAMPLE NUMBERS (not from the page, made up for this visual): relevance 0 to 1, importance
 * 1 to 10 (shown as importance / 10), recency = 0.95 ^ days, score = the sum of the three,
 * k = 1 episode goes into the prompt, and the Monday episodes start 3 days old (Thursday).
 * The chips and the stage take every number from these rules.
 */

export type EpisodeId = "fixedWait" | "networkWait" | "otherFile";

export type Episode = {
  id: EpisodeId;
  /** Relevance to the new task, 0 to 1 (example). */
  relevance: number;
  /** Importance, a whole number 1 to 10 (example). */
  importance: number;
  /** The first step (0-based) at which the episode exists. */
  fromStep: number;
  /** Does the episode follow the slider (the Monday episodes) or have a fixed age? */
  fixedAge: number | null;
};

/** Order = order in which the episodes happened. */
export const EPISODES: readonly Episode[] = [
  { id: "fixedWait", relevance: 0.7, importance: 3, fromStep: 0, fixedAge: null },
  { id: "networkWait", relevance: 0.9, importance: 8, fromStep: 1, fixedAge: null },
  { id: "otherFile", relevance: 0.6, importance: 6, fromStep: 3, fixedAge: 1 },
];

export const EPISODE_IDS: readonly EpisodeId[] = EPISODES.map((e) => e.id);

/** Recency factor for each day (example). */
export const DECAY = 0.95;
/** How many episodes go into the prompt (example). */
export const K = 1;
export const DEFAULT_DAYS = 3;
export const MAX_DAYS = 60;
/** The step (0-based) at which the log is written, scored and sent. */
export const SAVE_STEP = 2;
export const SCORE_STEP = 4;
export const PROMPT_STEP = 5;

const round2 = (n: number): number => Math.round(n * 100) / 100;

function episode(id: EpisodeId): Episode {
  return EPISODES.find((e) => e.id === id) ?? EPISODES[0]!;
}

export function clampDays(days: unknown): number {
  const n = typeof days === "number" && Number.isFinite(days) ? Math.round(days) : DEFAULT_DAYS;
  return Math.max(0, Math.min(MAX_DAYS, n));
}

/** Age of an episode in days. `days` is the age of the Monday episodes. */
export function ageOf(id: EpisodeId, days: number): number {
  const fixed = episode(id).fixedAge;
  return fixed === null ? clampDays(days) : fixed;
}

export type Parts = { relevance: number; recency: number; importance: number; score: number };

export function partsOf(id: EpisodeId, days: number): Parts {
  const e = episode(id);
  const relevance = e.relevance;
  const recency = round2(Math.pow(DECAY, ageOf(id, days)));
  const importance = round2(e.importance / 10);
  return { relevance, recency, importance, score: round2(relevance + recency + importance) };
}

/** The episodes that exist at a step. */
export function existing(step: number): readonly EpisodeId[] {
  return EPISODES.filter((e) => e.fromStep <= step).map((e) => e.id);
}

/** Episodes written to the log at a step: none before the save step. */
export function savedIds(step: number): readonly EpisodeId[] {
  if (step < SAVE_STEP) return [];
  return existing(step);
}

export function savedCount(step: number): number {
  return savedIds(step).length;
}

/** The saved episodes from best score to worst. A tie goes to the newer episode. */
export function ranked(step: number, days: number): readonly EpisodeId[] {
  const ids = [...savedIds(step)];
  return ids.sort((a, b) => {
    const diff = partsOf(b, days).score - partsOf(a, days).score;
    return diff !== 0 ? diff : ids.indexOf(b) - ids.indexOf(a);
  });
}

/** The episodes that enter the prompt at a step: the top K once the step has reached the prompt. */
export function promptIds(step: number, days: number): readonly EpisodeId[] {
  return step >= PROMPT_STEP ? ranked(step, days).slice(0, K) : [];
}

export function bestScore(step: number, days: number): number {
  const top = ranked(step, days)[0];
  return top ? partsOf(top, days).score : 0;
}

/** The first age (days) at which the Wednesday episode beats the network-wait episode. */
export function crossoverDays(): number {
  for (let d = 0; d <= MAX_DAYS; d++) {
    if (ranked(99, d)[0] === "otherFile") return d;
  }
  return -1;
}
