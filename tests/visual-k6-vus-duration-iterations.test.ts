import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-vus-duration-iterations.ts";
import { k6VusDurationIterationsChips } from "../lib/visuals/k6-vus-duration-iterations-chips.ts";
import {
  SLEEP_FROM_STEP,
  SLEEP_MAX,
  SLEEP_MIN,
  SLEEP_STEP,
  cleanSleep,
  finishSeconds,
  fmtInt,
  fmtTime,
  iterationsAt,
  iterationsFor,
  modeAt,
  secondsFor,
  sleepAt,
  vusAt,
} from "../lib/visuals/k6-vus-duration-iterations.ts";

const hasBangla = (s: string) => /[\u0980-\u09FF]/.test(s);

test("the aha: no sleep gives thousands of iterations, sleep(1) a little under 100", () => {
  assert.equal(iterationsFor(10, 10, 3.26, 0), 30674);
  assert.equal(iterationsFor(10, 10, 3.26, 1), 99);
  assert.ok(iterationsFor(10, 10, 3.26, 1) < 100);
});

test("the page's fixed work: 1000 iterations over 10 VUs at 4.12 ms take about 0.41 s", () => {
  assert.ok(Math.abs(secondsFor(1000, 10, 4.12, 0) - 0.412) < 1e-9);
  assert.equal(fmtTime(finishSeconds()), "0.41 s");
  assert.equal(modeAt(3), "iterations");
  assert.equal(modeAt(2), "duration");
});

test("a slow server and more sleep both give fewer iterations", () => {
  assert.ok(iterationsAt(5, 0) < iterationsAt(2, 0));
  let last = Infinity;
  for (let s = SLEEP_MIN; s <= SLEEP_MAX; s += SLEEP_STEP) {
    const n = iterationsAt(4, s);
    assert.ok(n < last);
    last = n;
  }
});

test("steps 0 and 1 show 1 VU then 10 VUs; sleep is 0 before the sleep step", () => {
  assert.equal(vusAt(0), 1);
  assert.equal(vusAt(1), 10);
  assert.equal(sleepAt(SLEEP_FROM_STEP - 1, 2), 0);
  assert.equal(sleepAt(SLEEP_FROM_STEP, 2), 2);
  assert.equal(cleanSleep(undefined), 1);
  assert.equal(cleanSleep(99), 2);
});

test("number formats", () => {
  assert.equal(fmtInt(30674), "30,674");
  assert.equal(fmtInt(99), "99");
  assert.equal(fmtTime(0.00326), "3.26 ms");
  assert.equal(fmtTime(1.00326), "1 s");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "k6-vus-duration-iterations");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(hasBangla(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]) {
      const chips = k6VusDurationIterationsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && hasBangla(c.label.bn) && c.value);
    }
  }
});

test("chips show the aha numbers", () => {
  const last = (step: number, live: unknown) => k6VusDurationIterationsChips(step, live).at(-1)?.value;
  assert.equal(last(2, undefined), "30,674");
  assert.equal(last(4, 1), "99");
  assert.equal(last(6, 0), "30,674");
  assert.equal(last(3, undefined), "1,000");
  assert.equal(k6VusDurationIterationsChips(0, undefined)[0]?.value, "1");
  assert.equal(k6VusDurationIterationsChips(4, 1)[2]?.value, "1 s");
});
