import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-drift-ab-noise-floor.ts";
import { driftAbNoiseFloorChips } from "../lib/visuals/drift-ab-noise-floor-chips.ts";
import {
  CATEGORIES,
  TRAFFIC_PERCENT,
  TRAFFIC_STEPS,
  averageGain,
  candidateBuckets,
  controlBuckets,
  defaultIndex,
  firstRealIndex,
  gap,
  guardrailOk,
  isReal,
  noiseFloor,
  refusalRatio,
  rerunScores,
  trafficIndex,
} from "../lib/visuals/drift-ab-noise-floor.ts";

test("the router sends 40 of 100 buckets to the candidate, as on the page", () => {
  assert.equal(TRAFFIC_PERCENT, 40);
  assert.equal(candidateBuckets(), 40);
  assert.equal(controlBuckets(), 60);
});

test("the aha: the same 0.02 gap is noise at low traffic and real at high traffic", () => {
  assert.equal(gap(), 0.02);
  assert.equal(isReal(20), false);
  assert.equal(isReal(100), false);
  assert.equal(isReal(400), true);
  assert.equal(isReal(20000), true);
  assert.equal(firstRealIndex(), 2);
});

test("the noise floor shrinks as traffic grows", () => {
  let last = Infinity;
  for (const n of TRAFFIC_STEPS) {
    assert.ok(noiseFloor(n) < last);
    last = noiseFloor(n);
  }
  assert.equal(noiseFloor(20), 0.0447);
  assert.equal(noiseFloor(1600), 0.005);
});

test("re-runs of the control stay inside the noise floor", () => {
  for (const n of TRAFFIC_STEPS) {
    const scores = rerunScores(n);
    assert.equal(scores.length, 5);
    for (const s of scores) assert.ok(Math.abs(s - 0.7) <= noiseFloor(n) / 2 + 1e-9);
  }
});

test("the guardrail case: 3x refusals fails the page's rule", () => {
  assert.equal(refusalRatio(), 3);
  assert.equal(guardrailOk(), false);
});

test("the categories: the average gain is +0.02 while category B loses", () => {
  assert.equal(averageGain(), 0.02);
  assert.equal(CATEGORIES[0].share + CATEGORIES[1].share, 100);
  assert.ok(CATEGORIES[1].gain < 0);
});

test("the slider index follows the live value, else the step", () => {
  assert.equal(defaultIndex(4), 0);
  assert.equal(defaultIndex(5), 3);
  assert.equal(trafficIndex(0, undefined), 0);
  assert.equal(trafficIndex(6, undefined), 3);
  assert.equal(trafficIndex(6, 1), 1);
  assert.equal(trafficIndex(6, 99), 3);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...TRAFFIC_STEPS.keys()]) {
      const chips = driftAbNoiseFloorChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  const low = driftAbNoiseFloorChips(4, 0);
  const high = driftAbNoiseFloorChips(4, 5);
  assert.equal(low[0]?.value, "20");
  assert.equal(low[1]?.value, "0.0447");
  assert.equal(low[2]?.value, "0.02 < 0.0447");
  assert.equal(high[0]?.value, "20,000");
  assert.equal(high[2]?.value, "0.02 > 0.0014");
  assert.equal(driftAbNoiseFloorChips(5, undefined)[2]?.value, "0.02 > 0.0050");
  assert.equal(driftAbNoiseFloorChips(1, undefined)[0]?.value, "40 / 100");
});

test("the def has 5 to 8 steps, short captions, learn steps in range and Bangla in every text", () => {
  assert.equal(DEF.id, "drift-ab-noise-floor");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const bangla = /[\u0980-\u09FF]/;
  const texts: { en: string; bn: string }[] = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) {
      assert.ok(c.text.en.split(/\s+/).length <= 8);
      texts.push(c.text);
    }
  }
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    texts.push(l.text);
  }
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn), t.en);
});
