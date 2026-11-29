import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cicd-gate-threshold.ts";
import { cicdGateThresholdChips } from "../lib/visuals/cicd-gate-threshold-chips.ts";
import { EXIT_FAIL, THRESHOLD_MAX, THRESHOLD_MIN, THRESHOLD_STEP, blockingTotal, casesAt, clampThreshold, costOk, gateExit, merges, passRatePct, passedCount } from "../lib/visuals/cicd-gate-threshold.ts";

const THRESHOLDS: number[] = [];
for (let t = THRESHOLD_MIN; t <= THRESHOLD_MAX; t += THRESHOLD_STEP) THRESHOLDS.push(t);

test("the run has 20 cases, 19 pass and the flaky case fails: 95%", () => {
  assert.equal(casesAt(2).length, 20);
  assert.equal(passedCount(2), 19);
  assert.equal(blockingTotal(2), 20);
  assert.equal(passRatePct(2), 95);
});

test("the aha: the same run is blocked at 100% and passes at 95%", () => {
  assert.equal(gateExit(5, 100), EXIT_FAIL);
  assert.equal(gateExit(5, 95), 0);
  assert.equal(merges(5, 70), true);
});

test("the gate flips exactly once as the threshold rises", () => {
  const results = THRESHOLDS.map((t) => merges(5, t));
  const flips = results.filter((r, i) => i > 0 && r !== results[i - 1]).length;
  assert.equal(flips, 1);
  assert.equal(results[0], true);
  assert.equal(results[results.length - 1], false);
});

test("isolating the flaky case leaves 19 / 19 and the gate passes at every threshold", () => {
  assert.equal(blockingTotal(6), 19);
  assert.equal(passRatePct(6), 100);
  for (const t of THRESHOLDS) assert.equal(merges(6, t), true);
  assert.equal(casesAt(6)[19], "moved");
});

test("the cost example is under the page's 0.01 limit and thresholds are clamped", () => {
  assert.equal(costOk(), true);
  assert.equal(clampThreshold(50), 70);
  assert.equal(clampThreshold(123), 100);
  assert.equal(clampThreshold(undefined), 100);
  assert.equal(clampThreshold(87), 85);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "cicd-gate-threshold");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every threshold, with Bangla labels", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...THRESHOLDS]) {
      const chips = cicdGateThresholdChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the threshold", () => {
  const blocked = cicdGateThresholdChips(5, 100);
  const open = cicdGateThresholdChips(5, 95);
  assert.equal(blocked.find((c) => c.label.en === "Threshold")?.value, "100%");
  assert.equal(blocked.find((c) => c.label.en === "Gate")?.value, "exit 100 ✗");
  assert.equal(open.find((c) => c.label.en === "Gate")?.value, "exit 0 ✓");
  assert.equal(cicdGateThresholdChips(2, undefined)[1]?.value, "19 / 20 · 95%");
  assert.equal(cicdGateThresholdChips(6, 100)[1]?.value, "19 / 19 · 100%");
});
