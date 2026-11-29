import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-deepeval-judge-calls.ts";
import { deepevalJudgeCallsChips } from "../lib/visuals/deepeval-judge-calls-chips.ts";
import { CASES, DEFAULT_THRESHOLD, SCORE_BAD, SCORE_GOOD, callsPerCase, faithfulnessCalls, judgeCalls, passes, scoreAt, thresholdFromTenths, verdictAt } from "../lib/visuals/deepeval-judge-calls.ts";

const LIVES = [undefined, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

test("the default threshold is the page's 0.5 and a score passes when it meets it", () => {
  assert.equal(DEFAULT_THRESHOLD, 0.5);
  assert.equal(passes(0.5, 0.5), true);
  assert.equal(passes(0.4, 0.5), false);
});

test("the aha: the same 0.6 passes at 0.5 and fails at 0.7", () => {
  assert.equal(passes(SCORE_GOOD, 0.5), true);
  assert.equal(passes(SCORE_GOOD, 0.6), true);
  assert.equal(passes(SCORE_GOOD, 0.7), false);
});

test("a bad answer at 0.2 fails at the default but passes when the threshold is 0.1", () => {
  assert.equal(scoreAt(7), SCORE_BAD);
  assert.equal(verdictAt(7, 0.5), false);
  assert.equal(verdictAt(7, 0.2), true);
  assert.equal(verdictAt(7, 0.1), true);
  assert.equal(verdictAt(7, 0.3), false);
});

test("faithfulness is claims + 1 calls, and judge calls multiply with cases", () => {
  assert.equal(faithfulnessCalls(5), 6);
  assert.equal(CASES, 50);
  assert.equal(judgeCalls(5), 100);
  assert.equal(callsPerCase(6), 7);
  assert.equal(judgeCalls(6), 350);
  assert.ok(judgeCalls(6) > judgeCalls(5));
});

test("the threshold slider maps tenths to 0.1 to 0.9 and clamps", () => {
  assert.equal(thresholdFromTenths(5), 0.5);
  assert.equal(thresholdFromTenths(0), 0.1);
  assert.equal(thresholdFromTenths(12), 0.9);
});

test("the DEF has 5 to 8 steps, the right id, and captions of at most 40 words", () => {
  assert.equal(DEF.id, "deepeval-judge-calls");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn && s.title.bn);
    assert.ok((s.changed ?? []) && (s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of (s.changed ?? [])) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of LIVES) {
      const chips = deepevalJudgeCallsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider: threshold, result and judge calls", () => {
  assert.equal(deepevalJudgeCallsChips(3, undefined)[1]?.value, "0.5");
  assert.equal(deepevalJudgeCallsChips(3, 0.5)[2]?.value, "✓");
  assert.equal(deepevalJudgeCallsChips(3, 0.7)[2]?.value, "✗");
  assert.equal(deepevalJudgeCallsChips(7, 0.1)[2]?.value, "✓");
  assert.equal(deepevalJudgeCallsChips(7, 0.5)[2]?.value, "✗");
  assert.equal(deepevalJudgeCallsChips(6, 0.5)[3]?.value, "350");
  assert.equal(deepevalJudgeCallsChips(5, 0.5)[3]?.value, "100");
});
