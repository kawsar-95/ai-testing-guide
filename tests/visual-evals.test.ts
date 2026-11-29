import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-evals.ts";
import { evalsChips } from "../lib/visuals/evals-chips.ts";
import { MAX_P, MIN_P, NORMAL_PASS_PCT, RUNS, STEP_P, TASKS, TOTAL_TRIALS, TRAPS, bars, barsVisible, clampP, passAllK, passAtK, pct, trialsSoFar } from "../lib/visuals/evals.ts";

test("the page's numbers: 30 tasks, 10 traps, 5 runs, 150 trials, 90 % on normal tasks", () => {
  assert.equal(TASKS, 30);
  assert.equal(TRAPS, 10);
  assert.equal(RUNS, 5);
  assert.equal(TOTAL_TRIALS, 150);
  assert.equal(NORMAL_PASS_PCT, 90);
});

test("the page's own sum: 75 % per try gives about 42 % for all three of three", () => {
  assert.equal(pct(passAllK(75, 3)), 42);
});

test("the aha: at 90 % per try pass^5 is about 59 %, far below pass@1", () => {
  assert.equal(pct(passAllK(90, 5)), 59);
  assert.equal(bars(90).atOne, 90);
  assert.equal(bars(90).allFive, 59);
  assert.equal(bars(90).atFive, 100);
});

test("pass^k never beats pass@1, and pass@k never falls below it", () => {
  for (let p = MIN_P; p <= MAX_P; p += STEP_P) {
    assert.ok(passAllK(p, RUNS) <= p + 1e-9);
    assert.ok(passAtK(p, RUNS) >= p - 1e-9);
  }
  assert.equal(bars(100).allFive, 100);
});

test("clampP keeps the slider in range and defaults to 90", () => {
  assert.equal(clampP(undefined), 90);
  assert.equal(clampP(10), MIN_P);
  assert.equal(clampP(500), MAX_P);
  assert.equal(clampP(73), 73);
});

test("trials grow with the step and end at 150", () => {
  assert.equal(trialsSoFar(0), 0);
  assert.equal(trialsSoFar(2), 1);
  assert.equal(trialsSoFar(4), 150);
  assert.equal(barsVisible(4), false);
  assert.equal(barsVisible(5), true);
});

test("the evals def has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "evals");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Bangla string has a Bangla letter", () => {
  const all: string[] = [DEF.title.bn, DEF.promise.bn, DEF.recap.bn];
  for (const s of DEF.steps) all.push(s.title.bn, s.body.bn, ...(s.changed ?? []).map((c) => c.text.bn));
  for (const l of DEF.learn ?? []) all.push(l.text.bn);
  for (let s = 0; s < DEF.steps.length; s++) for (const c of evalsChips(s, 90)) all.push(c.label.bn);
  for (const t of all) assert.ok(/[\u0980-\u09FF]/.test(t), t);
});

test("chips exist on every step and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_P, 75, 90, MAX_P]) {
      const chips = evalsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(evalsChips(0, undefined)[0]?.value, "30");
  assert.equal(evalsChips(4, 90)[1]?.value, "150");
  assert.equal(evalsChips(5, undefined)[2]?.value, "90 %");
  assert.equal(evalsChips(5, undefined)[3]?.value, "59 %");
  assert.equal(evalsChips(5, 100)[3]?.value, "100 %");
  assert.equal(evalsChips(7, 50)[3]?.value, "3 %");
});
