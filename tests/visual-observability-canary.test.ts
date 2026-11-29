import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-observability-canary.ts";
import { observabilityCanaryChips } from "../lib/visuals/observability-canary-chips.ts";
import {
  BASELINE,
  MAX_WINDOW,
  MIN_WINDOW,
  POINTS,
  THRESHOLD,
  UPDATE_AT,
  detectionDelay,
  fireAt,
  firedSoFar,
  isFalseAlarm,
  readLive,
  scores,
  visibleCount,
} from "../lib/visuals/observability-canary.ts";

test("the threshold comes from the baseline: 0.90 minus 0.05 is 0.85", () => {
  assert.equal(BASELINE, 90);
  assert.equal(THRESHOLD, 85);
  assert.equal(scores(true).length, POINTS);
  assert.equal(scores(false).length, POINTS);
});

test("the aha: a window of 1 raises a false alarm on the single bad score", () => {
  assert.deepEqual(fireAt(true, 1), [4, UPDATE_AT]);
  assert.equal(isFalseAlarm(4, true), true);
  assert.equal(isFalseAlarm(UPDATE_AT, true), false);
});

test("the aha: a window of 2 to 6 fires once, only after the update", () => {
  for (let w = 2; w <= MAX_WINDOW; w++) {
    const fires = fireAt(true, w);
    assert.equal(fires.length, 1, `window ${w}`);
    assert.equal(fires[0], UPDATE_AT + w - 1);
    assert.equal(isFalseAlarm(fires[0] ?? 0, true), false);
    assert.equal(detectionDelay({ window: w, update: true }), w - 1);
  }
});

test("without the silent update only the window of 1 fires, and it is false", () => {
  assert.deepEqual(fireAt(false, 1), [4]);
  for (let w = 2; w <= MAX_WINDOW; w++) assert.deepEqual(fireAt(false, w), []);
  assert.equal(detectionDelay({ window: 3, update: false }), null);
});

test("the plot grows with the step and ends with all points", () => {
  let last = 0;
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.ok(visibleCount(s) >= last);
    last = visibleCount(s);
  }
  assert.equal(visibleCount(DEF.steps.length - 1), POINTS);
  assert.equal(firedSoFar(5, { window: 3, update: true }).length, 0);
  assert.equal(firedSoFar(6, { window: 3, update: true }).length, 1);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "observability-canary");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 40, s.title.en);
  }
});

test("the learn steps are in range", () => {
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, bangla, t.en);
  }
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const update of [true, false]) {
      for (let w = MIN_WINDOW; w <= MAX_WINDOW; w++) {
        const chips = observabilityCanaryChips(s, { window: w, update });
        assert.ok(chips.length >= 2 && chips.length <= 4);
        for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
        assert.equal(chips.find((c) => c.label.en === "Window")?.value, `${w} h`);
      }
    }
  }
  assert.equal(readLive(undefined).window, 3);
});

test("the chips show the threshold and the alert counts at the end", () => {
  const last = DEF.steps.length - 1;
  const c1 = observabilityCanaryChips(last, { window: 1, update: true });
  const c3 = observabilityCanaryChips(last, { window: 3, update: true });
  assert.equal(c3.find((c) => c.label.en === "Threshold")?.value, "0.85");
  assert.equal(c1.find((c) => c.label.en === "Alerts / false")?.value, "2 / 1");
  assert.equal(c3.find((c) => c.label.en === "Alerts / false")?.value, "1 / 0");
  assert.equal(observabilityCanaryChips(last, { window: 3, update: false }).find((c) => c.label.en === "Alerts / false")?.value, "0 / 0");
});
