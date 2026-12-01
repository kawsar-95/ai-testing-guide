import { test } from "node:test";
import assert from "node:assert/strict";
import { recordQuizResult, REVIEW_INTERVALS_DAYS, type MasteryState } from "../lib/ultralearning/mastery.ts";
import { TOPICS } from "../lib/ultralearning/topics.ts";

// ACCEPTANCE TEST: spaced repetition must not be gameable by cramming, and the pass mark the topic
// cards promise (80%) must be the pass mark the engine enforces.
//   - first pass                 -> mastered, stage 0, due now
//   - fail after mastery         -> stage 0, due now (any time, even early)
//   - pass after mastery, due    -> advance exactly one stage (even if very overdue)
//   - pass after mastery, early  -> schedule unchanged (cramming earns nothing); scores still recorded

const DAY = 24 * 60 * 60 * 1000;
const MIN = 60 * 1000;
const T0 = Date.UTC(2026, 11, 2, 10, 0, 0);
const ID = "agentic-qa";
const run = (state: MasteryState, score: number, ms: number) => recordQuizResult(state, ID, score, new Date(ms));
const at = (state: MasteryState) => state[ID]!;
const nextMs = (state: MasteryState) => Date.parse(at(state).nextReviewAt!);

test("a first pass masters the topic, due immediately; a first fail does not", () => {
  const passed = run({}, 100, T0);
  assert.notEqual(at(passed).masteredAt, null);
  assert.equal(at(passed).reviewStage, 0);
  assert.equal(nextMs(passed), T0);
  const failed = run({}, 40, T0);
  assert.equal(at(failed).masteredAt, null);
  assert.equal(at(failed).nextReviewAt, null);
});

test("the same-day review, due right after mastery, advances to the next-day stage", () => {
  const s1 = run(run({}, 100, T0), 100, T0 + MIN);
  assert.equal(at(s1).reviewStage, 1);
  assert.equal(nextMs(s1), T0 + MIN + REVIEW_INTERVALS_DAYS[1] * DAY);
});

test("a pass before the review is due does not move the schedule, but the attempt is still recorded", () => {
  const s1 = run(run({}, 100, T0), 100, T0 + MIN);
  const early = run(s1, 90, T0 + 2 * MIN);
  assert.equal(at(early).reviewStage, at(s1).reviewStage);
  assert.equal(at(early).nextReviewAt, at(s1).nextReviewAt);
  assert.equal(at(early).attempts, at(s1).attempts + 1);
  assert.equal(at(early).lastScore, 90);
});

test("cramming (ten perfect attempts one minute apart) cannot reach the long intervals", () => {
  let s = run({}, 100, T0);
  for (let i = 1; i <= 10; i++) s = run(s, 100, T0 + i * MIN);
  assert.ok(at(s).reviewStage <= 1, `ended at stage ${at(s).reviewStage}`);
  assert.ok(nextMs(s) <= T0 + DAY + 10 * MIN, "next review is more than a day away");
});

test("a failed review resets to stage 0, due immediately, even when it was early", () => {
  const s1 = run(run({}, 100, T0), 100, T0 + MIN);
  const failed = run(s1, 20, T0 + 2 * MIN);
  assert.equal(at(failed).reviewStage, 0);
  assert.equal(nextMs(failed), T0 + 2 * MIN);
  assert.notEqual(at(failed).masteredAt, null, "the topic stays mastered; only its schedule resets");
});

test("a very overdue review advances one stage, not several", () => {
  const s1 = run(run({}, 100, T0), 100, T0 + MIN);
  const late = nextMs(s1) + 40 * DAY;
  const s2 = run(s1, 100, late);
  assert.equal(at(s2).reviewStage, 2);
  assert.equal(nextMs(s2), late + REVIEW_INTERVALS_DAYS[2] * DAY);
});

test("passing exactly when due walks the whole ladder: same day, 1, 3, 7, 30 days", () => {
  let s = run({}, 100, T0);
  let now = T0;
  const stages = [at(s).reviewStage];
  for (let i = 1; i < REVIEW_INTERVALS_DAYS.length; i++) {
    now = Math.max(now, nextMs(s));
    s = run(s, 100, now);
    stages.push(at(s).reviewStage);
  }
  assert.deepEqual(stages, [0, 1, 2, 3, 4]);
  assert.equal(nextMs(s), now + 30 * DAY);
  now = nextMs(s);
  const again = run(s, 100, now);
  assert.equal(at(again).reviewStage, 4, "the last stage stays at 30 days");
  assert.equal(nextMs(again), now + 30 * DAY);
});

test("the engine enforces the 80% pass mark every quiz topic promises", () => {
  for (const t of TOPICS.filter((x) => x.tier <= 2)) {
    const below = recordQuizResult({}, t.id, 79, new Date(T0))[t.id]!;
    assert.equal(below.masteredAt, null, `${t.id}: 79% must not master the topic`);
    const exact = recordQuizResult({}, t.id, 80, new Date(T0))[t.id]!;
    assert.notEqual(exact.masteredAt, null, `${t.id}: 80% must master the topic`);
  }
  for (const t of TOPICS) {
    for (const m of t.masteryCriteria.matchAll(/(\d+)\s*%/g)) {
      assert.equal(Number(m[1]), 80, `${t.id}.masteryCriteria promises ${m[1]}%, but the engine enforces 80%`);
    }
  }
});
