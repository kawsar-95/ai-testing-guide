import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPICS, TIER_LABELS, topicsByTier, getTopic, prerequisiteOrder } from "../lib/ultralearning/topics.ts";
import {
  DEFAULT_PASS_SCORE,
  REVIEW_INTERVALS_DAYS,
  dueForReview,
  isMastered,
  masteryDistribution,
  nextReviewDate,
  parseMasteryState,
  recordQuizResult,
  serializeMasteryState,
  tierCompletionPercent,
  weakAreas,
  type MasteryState,
} from "../lib/ultralearning/mastery.ts";
import { QUIZZES, getQuiz, scoreQuiz } from "../lib/ultralearning/quizzes.ts";
import { ULTRALEARNING_HOME, ULTRALEARNING_ROUTES, ULTRALEARNING_UI } from "../lib/ultralearning/ui.ts";
import { sitemapPaths } from "../lib/sitemap.ts";
import { CONTENT_PAGES, PROGRESS_KEYS } from "../lib/reading-state.ts";
import { MASTERY_KEY } from "../lib/ultralearning/mastery.ts";

// ---------- Topic audit ----------

test("TOPICS has exactly the 23 CONTENT_PAGES dirs, each once", () => {
  const dirs = new Set(CONTENT_PAGES.map((p) => p.dir));
  assert.equal(TOPICS.length, 23);
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, 23);
  for (const topic of TOPICS) assert.ok(dirs.has(topic.id), `${topic.id} is not a CONTENT_PAGES dir`);
  for (const dir of dirs) assert.ok(TOPICS.some((t) => t.id === dir), `${dir} has no ultralearning topic`);
});

test("the tier split is roughly 20/30/30/20 and every topic has the required fields", () => {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const topic of TOPICS) {
    counts[topic.tier] += 1;
    assert.ok(topic.why.length > 20, `${topic.id} why is too short`);
    assert.ok(topic.understand.length >= 1, `${topic.id} needs at least one understand item`);
    assert.ok(topic.doAction.length >= 1, `${topic.id} needs at least one do item`);
    assert.ok(topic.exercise.length > 10, `${topic.id} needs a real exercise`);
    assert.ok(topic.masteryCriteria.length > 10, `${topic.id} needs mastery criteria`);
    assert.ok(topic.effortHours > 0, `${topic.id} needs an effort estimate`);
    assert.equal(topic.essential, topic.tier === 1 || topic.tier === 2);
    for (const dep of topic.prerequisites) assert.ok(getTopic(dep), `${topic.id} has an unknown prerequisite ${dep}`);
  }
  assert.deepEqual(counts, { 1: 5, 2: 7, 3: 8, 4: 3 });
  assert.equal(counts[1] + counts[2] + counts[3] + counts[4], 23);
});

test("topicsByTier and TIER_LABELS agree with the tier field", () => {
  for (const tier of [1, 2, 3, 4] as const) {
    assert.ok(TIER_LABELS[tier].includes(`Tier ${tier}`));
    for (const topic of topicsByTier(tier)) assert.equal(topic.tier, tier);
  }
});

test("prerequisiteOrder places every prerequisite before its dependent topic", () => {
  const order = prerequisiteOrder();
  assert.equal(new Set(order).size, TOPICS.length);
  const indexOf = new Map(order.map((id, i) => [id, i]));
  for (const topic of TOPICS) {
    for (const dep of topic.prerequisites) {
      assert.ok(indexOf.get(dep)! < indexOf.get(topic.id)!, `${dep} must come before ${topic.id}`);
    }
  }
});

// ---------- Mastery + spaced repetition ----------

test("parseMasteryState tolerates bad input", () => {
  assert.deepEqual(parseMasteryState(null), {});
  assert.deepEqual(parseMasteryState("not json"), {});
  assert.deepEqual(parseMasteryState("[]"), {});
  assert.deepEqual(parseMasteryState('{"agentic-qa":{"bestScore":80}}'), { "agentic-qa": { bestScore: 80 } });
});

test("recordQuizResult never marks mastery from an empty/zero attempt, only a passing score", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  let state: MasteryState = {};
  state = recordQuizResult(state, "harness", 50, now);
  assert.equal(isMastered(state, "harness"), false);
  assert.equal(state.harness!.bestScore, 50);
  assert.equal(state.harness!.nextReviewAt, null);
});

test("a passing quiz marks mastery and schedules the same-day review", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  const state = recordQuizResult({}, "harness", 80, now, DEFAULT_PASS_SCORE);
  assert.ok(isMastered(state, "harness"));
  assert.equal(state.harness!.reviewStage, 0);
  assert.equal(state.harness!.nextReviewAt, nextReviewDate(0, now).toISOString());
  assert.equal(REVIEW_INTERVALS_DAYS[0], 0);
});

test("the spaced-repetition schedule advances same-day, +1, +3, +7, +30", () => {
  assert.deepEqual([...REVIEW_INTERVALS_DAYS], [0, 1, 3, 7, 30]);
  let state: MasteryState = recordQuizResult({}, "harness", 90, new Date("2026-01-01T00:00:00Z"));
  const passDates = ["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-12"];
  for (let i = 0; i < passDates.length; i++) {
    state = recordQuizResult(state, "harness", 90, new Date(`${passDates[i]}T00:00:00Z`));
  }
  assert.equal(state.harness!.reviewStage, 4);
  assert.equal(state.harness!.nextReviewAt, nextReviewDate(4, new Date(`${passDates[3]}T00:00:00Z`)).toISOString());
});

test("a failed review after mastery resets to same-day (stage 0), it does not un-master the topic", () => {
  let state: MasteryState = recordQuizResult({}, "harness", 90, new Date("2026-01-01T00:00:00Z"));
  state = recordQuizResult(state, "harness", 90, new Date("2026-01-02T00:00:00Z")); // -> stage 1
  assert.equal(state.harness!.reviewStage, 1);
  state = recordQuizResult(state, "harness", 20, new Date("2026-01-05T00:00:00Z")); // fails the review
  assert.ok(isMastered(state, "harness"), "stays mastered once achieved");
  assert.equal(state.harness!.reviewStage, 0, "resets to same-day review on a failed recall");
});

test("dueForReview lists mastered topics whose review date has arrived, oldest first", () => {
  let state: MasteryState = recordQuizResult({}, "harness", 90, new Date("2026-01-01T00:00:00Z"));
  state = recordQuizResult(state, "extend", 90, new Date("2025-12-30T00:00:00Z"));
  const due = dueForReview(state, new Date("2026-01-01T00:00:00Z"));
  assert.deepEqual(due, ["extend", "harness"]);
});

test("weakAreas flags a low score, an overdue review, and repeated failed attempts", () => {
  const now = new Date("2026-02-01T00:00:00Z");
  let state: MasteryState = {};
  state = recordQuizResult(state, "ai-ml-testing", 40, new Date("2026-01-01T00:00:00Z"));
  state = recordQuizResult(state, "ai-ml-testing", 50, new Date("2026-01-02T00:00:00Z"));
  state = recordQuizResult(state, "extend", 90, new Date("2026-01-01T00:00:00Z")); // overdue by now
  const weak = weakAreas(state, now);
  const ids = weak.map((w) => w.id);
  assert.ok(ids.includes("ai-ml-testing"));
  assert.ok(ids.includes("extend"));
  const mlEntry = weak.find((w) => w.id === "ai-ml-testing")!;
  assert.equal(mlEntry.reason, "not-mastered-but-studied");
  const extendEntry = weak.find((w) => w.id === "extend")!;
  assert.equal(extendEntry.reason, "overdue");
});

test("masteryDistribution and tierCompletionPercent count only known topics", () => {
  const state = recordQuizResult({}, "harness", 90, new Date());
  const dist = masteryDistribution(state, ["harness", "extend", "automate"]);
  assert.deepEqual(dist, { mastered: 1, studying: 0, notStarted: 2, total: 3 });
  assert.equal(tierCompletionPercent({}, []), 0);
  assert.equal(tierCompletionPercent(state, ["harness", "extend"]), 50);
});

// ---------- Quiz engine ----------

test("every Tier 1 and Tier 2 topic has a quiz with at least 2 questions, each with a valid answer index", () => {
  const essentialIds = TOPICS.filter((t) => t.essential).map((t) => t.id);
  for (const id of essentialIds) {
    const quiz = getQuiz(id);
    assert.ok(quiz, `${id} (Tier 1/2) has no quiz`);
    assert.ok(quiz!.questions.length >= 2, `${id} quiz is too short`);
    for (const q of quiz!.questions) {
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${q.id} has an out-of-range answer`);
      assert.ok(new Set(q.choices).size === q.choices.length, `${q.id} has duplicate choices`);
    }
  }
});

test("scoreQuiz scores a full pass as 100 and a full miss as 0", () => {
  const quiz = QUIZZES[0];
  const allCorrect = Object.fromEntries(quiz.questions.map((q) => [q.id, q.answer]));
  const allWrong = Object.fromEntries(quiz.questions.map((q) => [q.id, (q.answer + 1) % q.choices.length]));
  assert.equal(scoreQuiz(quiz, allCorrect), 100);
  assert.equal(scoreQuiz(quiz, allWrong), 0);
});

// ---------- Route + export wiring ----------

test("the Ultralearning page is in the sitemap and its route map", () => {
  assert.equal(ULTRALEARNING_HOME, "/ultralearning/");
  assert.ok(sitemapPaths().includes(ULTRALEARNING_HOME));
  assert.deepEqual([...ULTRALEARNING_ROUTES], [ULTRALEARNING_HOME]);
});

test("the mastery key is part of the exported/reset progress keys", () => {
  assert.equal(MASTERY_KEY, "ultralearning-mastery");
  assert.ok(PROGRESS_KEYS.includes(MASTERY_KEY));
});

test("the Ultralearning route has its own app route file", () => {
  const src = readFileSync(new URL("../app/(site)/ultralearning/page.tsx", import.meta.url), "utf8");
  assert.match(src, /UltralearningPage/);
});

test("ULTRALEARNING_UI has a nav label and a description for metadata", () => {
  assert.ok(ULTRALEARNING_UI.navLabel.length > 0);
  assert.ok(ULTRALEARNING_UI.description.length > 0);
});
