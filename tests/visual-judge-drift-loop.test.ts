import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-judge-drift-loop.ts";
import { judgeDriftLoopChips } from "../lib/visuals/judge-drift-loop-chips.ts";
import { BAR_PERCENT, CASES, RUNS, accuracyPercent, callsSoFar, casesRight, fixesApplied, flipsSoFar, judgeTestPasses, passesSoFar, runsShown, verdicts } from "../lib/visuals/judge-drift-loop.ts";

const words = (s: string) => s.trim().split(/\s+/).length;

test("the aha: a vague rubric flips, a binary pinned judge is steady", () => {
  assert.equal(verdicts(false).length, RUNS);
  assert.equal(verdicts(false).filter(Boolean).length, 7);
  assert.equal(verdicts(true).filter(Boolean).length, 10);
  assert.ok(flipsSoFar(5, false) > 0);
  assert.equal(flipsSoFar(5, true), 0);
});

test("runs grow with the step and end at 10", () => {
  let last = 0;
  for (let s = 0; s < 8; s++) {
    assert.ok(runsShown(s) >= last);
    last = runsShown(s);
  }
  assert.equal(runsShown(7), RUNS);
  assert.equal(passesSoFar(3, false), 2);
  assert.equal(flipsSoFar(3, false), 1);
});

test("the judge test: vague judge under the 95% bar, pinned judge at it", () => {
  assert.equal(CASES, 20);
  assert.equal(BAR_PERCENT, 95);
  assert.equal(casesRight(false), 15);
  assert.equal(casesRight(true), 19);
  assert.equal(accuracyPercent(true), 95);
  assert.equal(judgeTestPasses(false), false);
  assert.equal(judgeTestPasses(true), true);
});

test("fixes applied are 0 or 3 of 3, and calls count the judge test too", () => {
  assert.equal(fixesApplied(false), 0);
  assert.equal(fixesApplied(true), 3);
  assert.equal(callsSoFar(4), 10);
  assert.equal(callsSoFar(6), 30);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "judge-drift-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40);
    assert.ok(words(s.body.bn) <= 45);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
    for (const c of changed) assert.ok(words(c.text.en) <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const learn = DEF.learn ?? [];
  for (const l of learn) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  assert.ok(learn.length >= 3 && learn.length <= 5);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)])];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and both control values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = judgeDriftLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the control", () => {
  assert.equal(judgeDriftLoopChips(4, false)[0]?.value, "7 / 10");
  assert.equal(judgeDriftLoopChips(4, true)[0]?.value, "10 / 10");
  assert.equal(judgeDriftLoopChips(4, undefined)[0]?.value, "7 / 10");
  assert.equal(judgeDriftLoopChips(4, false)[1]?.value, "0 / 3");
  assert.equal(judgeDriftLoopChips(4, true)[1]?.value, "3 / 3");
  assert.equal(judgeDriftLoopChips(0, false)[0]?.value, "— / 10");
});

test("the judge accuracy chip appears from the judge test step", () => {
  assert.equal(judgeDriftLoopChips(5, true).length, 3);
  assert.equal(judgeDriftLoopChips(6, false)[3]?.value, "15 / 20");
  assert.equal(judgeDriftLoopChips(7, true)[3]?.value, "19 / 20");
});
