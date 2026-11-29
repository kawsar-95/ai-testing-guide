import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-interview-intro.ts";
import { interviewIntroChips } from "../lib/visuals/interview-intro-chips.ts";
import { avgRps, clampUsers, exactRps, fmt, grownRps, isDone, perDay, roundNice, stepsDone } from "../lib/visuals/interview-intro.ts";

test("the page's sum: 10M users x 10 = 100M a day, about 1,200 req/s", () => {
  assert.equal(perDay(10), 100_000_000);
  assert.equal(Math.round(exactRps(10)), 1157);
  assert.equal(avgRps(10), 1200);
});

test("rounding keeps two significant figures", () => {
  assert.equal(roundNice(1157.4), 1200);
  assert.equal(roundNice(116), 120);
  assert.equal(roundNice(11574), 12000);
  assert.equal(fmt(1200), "1,200");
  assert.equal(fmt(100000000), "100,000,000");
});

test("growth of 2x and 10x scales the average", () => {
  assert.equal(grownRps(10, 2), 2300);
  assert.equal(grownRps(10, 10), 12000);
  assert.ok(grownRps(10, 10) > grownRps(10, 2));
});

test("steps done: grows to 5, and the break step drops clarify", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(stepsDone), [1, 2, 3, 4, 5, 4, 5]);
  assert.equal(isDone(0, 5), false);
  assert.equal(isDone(1, 5), true);
  assert.equal(isDone(0, 6), true);
});

test("the user count is clamped to the slider range", () => {
  assert.equal(clampUsers(0), 1);
  assert.equal(clampUsers(500), 100);
  assert.equal(clampUsers(Number.NaN), 10);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "interview-intro");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(bangla.test(t.bn), t.bn);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 10, 50, 100]) {
      const chips = interviewIntroChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider and the step", () => {
  const at = (step: number, live: unknown) => interviewIntroChips(step, live).map((c) => c.value);
  assert.deepEqual(at(0, undefined), ["10M", "1 / 5"]);
  assert.deepEqual(at(1, undefined), ["10M", "100M", "~1,200", "2 / 5"]);
  assert.deepEqual(at(1, 50), ["50M", "500M", "~5,800", "2 / 5"]);
  assert.equal(at(5, 10)[3], "4 / 5");
  assert.equal(at(6, 10)[3], "5 / 5");
});
