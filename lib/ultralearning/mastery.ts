/**
 * The mastery + spaced-repetition data model. Pure functions only (same split as lib/prep/progress.ts):
 * the React hook lives in components/ultralearning/useMastery.ts.
 *
 * A topic is "read" when its pages are in CONTENT_PAGES' page-read list (lib/reading-state.ts) — that
 * signal already exists. A topic is "mastered" only after passing a quiz at or above its pass
 * threshold: never from a page visit alone. Once mastered, it enters the spaced-repetition schedule
 * at same-day, then +1, +3, +7, +30 days from the day it was last reviewed successfully.
 */
import type { TopicId } from "./topics.ts";

/** The localStorage key of the whole mastery/review state (one JSON blob, like prep-progress). */
export const MASTERY_KEY = "ultralearning-mastery";

/** Days from a successful review to the next review, by review stage (0 = first pass, 4 = last step). */
export const REVIEW_INTERVALS_DAYS: readonly number[] = [0, 1, 3, 7, 30];

export const DAY_MS = 24 * 60 * 60 * 1000;

export type TopicMastery = {
  /** 0 to 100, the most recent quiz score. */
  bestScore: number;
  lastScore: number;
  attempts: number;
  /** ISO timestamp of the first passing attempt, or null if never mastered. */
  masteredAt: string | null;
  /** Index into REVIEW_INTERVALS_DAYS: how far along the spaced-repetition schedule this topic is. */
  reviewStage: number;
  /** ISO timestamp of the next scheduled review, or null if not yet mastered. */
  nextReviewAt: string | null;
  /** ISO timestamp of the last time a quiz was taken for this topic. */
  lastAttemptAt: string;
};

export type MasteryState = Partial<Record<TopicId, TopicMastery>>;

export function parseMasteryState(raw: string | null): MasteryState {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return value as MasteryState;
  } catch {
    return {};
  }
}

export function serializeMasteryState(state: MasteryState): string {
  return JSON.stringify(state);
}

/** Quiz results are "passed" at this score and above, by default — every topic card promises this same bar (80%), so the engine enforces it. */
export const DEFAULT_PASS_SCORE = 80;

/**
 * Record one quiz attempt's result (0-100). On the first passing attempt, marks the topic mastered
 * and schedules the same-day review (reviewStage 0). On a later passing attempt taken on/after the
 * scheduled nextReviewAt, advances to the next review stage. A failing attempt updates the score but
 * does not advance mastery or the schedule, so it surfaces as a weak area.
 */
export function recordQuizResult(
  state: MasteryState,
  topicId: TopicId,
  scorePercent: number,
  now: Date,
  passScore: number = DEFAULT_PASS_SCORE,
): MasteryState {
  const score = Math.min(100, Math.max(0, Math.round(scorePercent)));
  const prev = state[topicId];
  const passed = score >= passScore;
  const nowIso = now.toISOString();

  if (!prev) {
    const mastered = passed;
    return {
      ...state,
      [topicId]: {
        bestScore: score,
        lastScore: score,
        attempts: 1,
        masteredAt: mastered ? nowIso : null,
        reviewStage: 0,
        nextReviewAt: mastered ? nextReviewDate(0, now).toISOString() : null,
        lastAttemptAt: nowIso,
      },
    };
  }

  const bestScore = Math.max(prev.bestScore, score);
  const attempts = prev.attempts + 1;

  // Not yet mastered: this attempt can establish first mastery.
  if (!prev.masteredAt) {
    const mastered = passed;
    return {
      ...state,
      [topicId]: {
        bestScore,
        lastScore: score,
        attempts,
        masteredAt: mastered ? nowIso : null,
        reviewStage: 0,
        nextReviewAt: mastered ? nextReviewDate(0, now).toISOString() : null,
        lastAttemptAt: nowIso,
      },
    };
  }

  // Already mastered: a passing review attempt advances the spaced-repetition schedule by one stage,
  // but only once the review is due. A pass before nextReviewAt keeps the schedule (cramming earns
  // nothing). A failing one resets to stage 0 (the topic has decayed and needs same-day review again).
  if (passed) {
    const due = !prev.nextReviewAt || now.getTime() >= new Date(prev.nextReviewAt).getTime();
    if (!due) {
      return {
        ...state,
        [topicId]: { ...prev, bestScore, lastScore: score, attempts, lastAttemptAt: nowIso },
      };
    }
    const nextStage = Math.min(prev.reviewStage + 1, REVIEW_INTERVALS_DAYS.length - 1);
    return {
      ...state,
      [topicId]: {
        bestScore,
        lastScore: score,
        attempts,
        masteredAt: prev.masteredAt,
        reviewStage: nextStage,
        nextReviewAt: nextReviewDate(nextStage, now).toISOString(),
        lastAttemptAt: nowIso,
      },
    };
  }
  return {
    ...state,
    [topicId]: {
      bestScore,
      lastScore: score,
      attempts,
      masteredAt: prev.masteredAt,
      reviewStage: 0,
      nextReviewAt: nextReviewDate(0, now).toISOString(),
      lastAttemptAt: nowIso,
    },
  };
}

export function nextReviewDate(reviewStage: number, from: Date): Date {
  const days = REVIEW_INTERVALS_DAYS[Math.min(reviewStage, REVIEW_INTERVALS_DAYS.length - 1)];
  return new Date(from.getTime() + days * DAY_MS);
}

export function isMastered(state: MasteryState, topicId: TopicId): boolean {
  return state[topicId]?.masteredAt != null;
}

/** Topic ids whose nextReviewAt has arrived (at or before `now`), oldest due first. */
export function dueForReview(state: MasteryState, now: Date): readonly TopicId[] {
  return (Object.entries(state) as [TopicId, TopicMastery][])
    .filter(([, m]) => m.nextReviewAt !== null && new Date(m.nextReviewAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(a[1].nextReviewAt!).getTime() - new Date(b[1].nextReviewAt!).getTime())
    .map(([id]) => id);
}

export type WeakArea = { id: TopicId; reason: "low-score" | "overdue" | "not-mastered-but-studied"; detail: string };

/**
 * Topics needing attention: a best score under the pass bar after at least one attempt, a review
 * overdue by more than 3 days, or several attempts with no mastery yet.
 */
export function weakAreas(state: MasteryState, now: Date, passScore: number = DEFAULT_PASS_SCORE): readonly WeakArea[] {
  const out: WeakArea[] = [];
  for (const [id, m] of Object.entries(state) as [TopicId, TopicMastery][]) {
    if (!m.masteredAt && m.bestScore < passScore) {
      out.push({ id, reason: m.attempts >= 2 ? "not-mastered-but-studied" : "low-score", detail: `Best score ${m.bestScore}% after ${m.attempts} attempt(s).` });
      continue;
    }
    if (m.nextReviewAt) {
      const overdueDays = (now.getTime() - new Date(m.nextReviewAt).getTime()) / DAY_MS;
      if (overdueDays > 3) out.push({ id, reason: "overdue", detail: `Review was due ${Math.floor(overdueDays)} day(s) ago.` });
    }
  }
  return out;
}

export type MasteryDistribution = { mastered: number; studying: number; notStarted: number; total: number };

export function masteryDistribution(state: MasteryState, topicIds: readonly TopicId[]): MasteryDistribution {
  let mastered = 0;
  let studying = 0;
  for (const id of topicIds) {
    const m = state[id];
    if (!m) continue;
    if (m.masteredAt) mastered += 1;
    else studying += 1;
  }
  return { mastered, studying, notStarted: topicIds.length - mastered - studying, total: topicIds.length };
}

/** Overall percent of a tier's topics that are mastered. 0 if the tier has no topics. */
export function tierCompletionPercent(state: MasteryState, tierTopicIds: readonly TopicId[]): number {
  if (tierTopicIds.length === 0) return 0;
  const mastered = tierTopicIds.filter((id) => isMastered(state, id)).length;
  return Math.floor((mastered / tierTopicIds.length) * 100);
}
