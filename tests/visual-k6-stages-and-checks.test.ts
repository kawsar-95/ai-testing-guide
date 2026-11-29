import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-stages-and-checks.ts";
import { k6StagesAndChecksChips } from "../lib/visuals/k6-stages-and-checks-chips.ts";
import {
  BASE_STAGES,
  HOLD_STAGES,
  checksAt,
  focusTime,
  formatClock,
  iterationsAt,
  passPercent,
  thresholdPasses,
  timeFor,
  totalSeconds,
  verdict,
  visibleEnd,
  vusAt,
} from "../lib/visuals/k6-stages-and-checks.ts";

test("the stages ramp in a straight line: 1, 50 at 1 min, 125 at 2:30, 200 only at 4:00, 0 at 6:00", () => {
  assert.equal(totalSeconds(BASE_STAGES), 360);
  assert.equal(vusAt(BASE_STAGES, 0), 1);
  assert.equal(vusAt(BASE_STAGES, 60), 50);
  assert.equal(vusAt(BASE_STAGES, 150), 125);
  assert.equal(vusAt(BASE_STAGES, 240), 200);
  assert.equal(vusAt(BASE_STAGES, 360), 0);
});

test("the aha: stage 2 is below 200 VUs at every moment before its end", () => {
  for (let t = 60; t < 240; t += 5) assert.ok(vusAt(BASE_STAGES, t) < 200);
});

test("iterations follow the page estimate: about 1,500 + 22,500 + 12,000 = 36,000", () => {
  assert.equal(iterationsAt(BASE_STAGES, 60), 1530);
  assert.equal(iterationsAt(BASE_STAGES, 240) - iterationsAt(BASE_STAGES, 60), 22500);
  assert.equal(iterationsAt(BASE_STAGES, 360) - iterationsAt(BASE_STAGES, 240), 12000);
  assert.ok(Math.abs(iterationsAt(BASE_STAGES, 360) - 36000) < 100);
});

test("2 checks per iteration, like the owner's run (36,018 to 72,036)", () => {
  assert.equal(checksAt(BASE_STAGES, 360), 2 * iterationsAt(BASE_STAGES, 360));
  assert.equal(2 * 36018, 72036);
});

test("the hold script keeps 200 VUs flat for the 3 minute stage", () => {
  assert.equal(totalSeconds(HOLD_STAGES), 420);
  for (const t of [120, 180, 240, 300]) assert.equal(vusAt(HOLD_STAGES, t), 200);
  assert.equal(vusAt(HOLD_STAGES, 420), 0);
});

test("a failed check does not fail the test, a threshold on checks does", () => {
  assert.equal(passPercent(5), 95);
  assert.equal(verdict(5), "passed");
  assert.equal(verdict(6), "failed");
  assert.equal(verdict(7), "passed");
  assert.equal(thresholdPasses(99), false);
  assert.equal(thresholdPasses(100), true);
});

test("the slider time is clamped to the drawn part of the script", () => {
  assert.equal(timeFor(0, 300), visibleEnd(0));
  assert.equal(timeFor(1, undefined), focusTime(1));
  assert.equal(timeFor(3, -5), 0);
  assert.equal(formatClock(150), "2:30");
});

test("the def has 5 to 8 steps with the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "k6-stages-and-checks");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const item of learn) assert.ok(item.step >= 0 && item.step < DEF.steps.length);
});

test("the chips exist for every step and every slider value, and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 60, 150, 240, 300, 360, 420]) {
      const chips = k6StagesAndChecksChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k6StagesAndChecksChips(1, 150)[0]?.value, "125");
  assert.equal(k6StagesAndChecksChips(2, 240)[0]?.value, "200");
  assert.equal(k6StagesAndChecksChips(2, 0)[0]?.value, "1");
  assert.equal(k6StagesAndChecksChips(3, undefined)[0]?.value, "100");
  assert.equal(k6StagesAndChecksChips(4, 360)[2]?.value, "72,060");
  assert.equal(k6StagesAndChecksChips(5, 360)[3]?.value, "95 %");
  assert.equal(k6StagesAndChecksChips(7, undefined)[0]?.value, "200");
});
