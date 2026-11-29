import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-observability-loop.ts";
import { aiObservabilityLoopChips } from "../lib/visuals/ai-observability-loop-chips.ts";
import { QUALITY_MAX, QUALITY_MIN, QUALITY_STEP, SAMPLE, THRESHOLD, TRACES, alerts, cellPasses, clampQuality, passCount, qualityAt, score, tracesAt } from "../lib/visuals/ai-observability-loop.ts";

test("the sample is the traces times the rate: 5% of 1000 is 50", () => {
  assert.equal(TRACES, 1000);
  assert.equal(SAMPLE, 50);
});

test("the aha: healthy 0.90 stays quiet, a drop to 0.60 fires at the 0.80 line", () => {
  assert.equal(score(0.9), 0.9);
  assert.equal(alerts(score(0.9)), false);
  assert.equal(score(0.6), 0.6);
  assert.equal(alerts(score(0.6)), true);
  assert.equal(alerts(THRESHOLD), false);
});

test("quality is the baseline until the last step, then the slider", () => {
  assert.equal(qualityAt(5, 50), 0.9);
  assert.equal(qualityAt(6, 50), 0.5);
  assert.equal(qualityAt(6, 1000), 1);
  assert.equal(clampQuality(Number.NaN), 60);
});

test("the cell spread passes exactly passCount cells", () => {
  for (let q = QUALITY_MIN; q <= QUALITY_MAX; q += QUALITY_STEP) {
    const pass = passCount(q / 100);
    let n = 0;
    for (let i = 0; i < SAMPLE; i++) if (cellPasses(i, pass)) n++;
    assert.equal(n, pass);
  }
});

test("traces: one call early, all traffic from step 2", () => {
  assert.equal(tracesAt(0), 1);
  assert.equal(tracesAt(2), 1000);
});

test("the DEF has 5 to 8 steps, the right id, captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "ai-observability-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of (DEF.learn ?? [])) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let v = QUALITY_MIN; v <= QUALITY_MAX; v += QUALITY_STEP) {
      const chips = aiObservabilityLoopChips(s, v);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(aiObservabilityLoopChips(s, undefined).length >= 1);
  }
});

test("the last step chips follow the slider", () => {
  const last = DEF.steps.length - 1;
  assert.equal(aiObservabilityLoopChips(last, 60)[2]?.value, "0.60 < 0.80");
  assert.equal(aiObservabilityLoopChips(last, 90)[2]?.value, "0.90 ≥ 0.80");
  assert.equal(aiObservabilityLoopChips(5, 50)[2]?.value, "0.90 ≥ 0.80");
});
