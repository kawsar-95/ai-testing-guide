import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-planning.ts";
import { fundamentalsPlanningChips } from "../lib/visuals/fundamentals-planning-chips.ts";
import { A, B_DEFAULT, B_MAX, B_MIN, M, SYLLABUS, bFor, estimate, estimatesGiven, rangeHigh, rangeLow, sd } from "../lib/visuals/fundamentals-planning.ts";

const LIVES = [undefined, "x", B_MIN, 6, B_DEFAULT, 10, B_MAX];

test("the checkout example: a=2, m=4, b=8 gives E=4.33 and SD=1", () => {
  assert.equal(estimate(B_DEFAULT), 4.33);
  assert.equal(sd(B_DEFAULT), 1);
  assert.equal(rangeLow(B_DEFAULT), 3.33);
  assert.equal(rangeHigh(B_DEFAULT), 5.33);
});

test("the syllabus example: 6, 9, 18 gives E=10 and SD=2", () => {
  assert.equal(estimate(SYLLABUS.b, SYLLABUS.a, SYLLABUS.m), 10);
  assert.equal(sd(SYLLABUS.b, SYLLABUS.a), 2);
  assert.equal(rangeLow(SYLLABUS.b, SYLLABUS.a, SYLLABUS.m), 8);
  assert.equal(rangeHigh(SYLLABUS.b, SYLLABUS.a, SYLLABUS.m), 12);
});

test("the aha: a longer worst case raises E and widens the band", () => {
  let lastE = 0;
  let lastSd = 0;
  for (let b = B_MIN; b <= B_MAX; b++) {
    assert.ok(estimate(b) > lastE);
    assert.ok(sd(b) > lastSd);
    lastE = estimate(b);
    lastSd = sd(b);
  }
  assert.equal(estimate(B_MAX), 5);
  assert.equal(sd(B_MAX), 1.67);
  assert.ok(estimate(B_MIN) < M + 1);
  assert.equal(A, 2);
});

test("bFor clamps the slider and falls back to the default", () => {
  assert.equal(bFor(undefined), B_DEFAULT);
  assert.equal(bFor(NaN), B_DEFAULT);
  assert.equal(bFor(100), B_MAX);
  assert.equal(bFor(0), B_MIN);
  assert.equal(bFor(9.4), 9);
});

test("estimates given grow from 0 to 3", () => {
  assert.equal(estimatesGiven(0), 0);
  assert.equal(estimatesGiven(2), 2);
  assert.equal(estimatesGiven(6), 3);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-planning");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters, and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of LIVES) {
      const chips = fundamentalsPlanningChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && bangla(c.label.bn) && c.value);
    }
  }
});

function bangla(s: string): boolean {
  return /[\u0980-\u09FF]/.test(s);
}

test("the chips follow the slider", () => {
  const find = (step: number, live: unknown, en: string) => fundamentalsPlanningChips(step, live).find((c) => c.label.en === en)?.value;
  assert.equal(find(5, undefined, "E (days)"), "4.33");
  assert.equal(find(5, B_DEFAULT, "SD (days)"), "1");
  assert.equal(find(5, B_DEFAULT, "Range (days)"), "3.33 – 5.33");
  assert.equal(find(6, B_MAX, "E (days)"), "5");
  assert.equal(find(6, B_MAX, "SD (days)"), "1.67");
  assert.equal(find(6, B_MAX, "b (days)"), "12");
  assert.equal(find(3, 10, "a / m / b (days)"), "2 / 4 / 10");
  assert.equal(find(0, undefined, "Estimates"), "0 / 3");
});
