import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ci-cd-for-ai.ts";
import { ciCdForAiChips } from "../lib/visuals/ci-cd-for-ai-chips.ts";
import { CASES, DEFAULT_PASSES, MAX_PASSES, MIN_PASSES, NEED, clampPasses, failedCells, gate, needed, passRate, runPasses, runsPassing, toleranceAt } from "../lib/visuals/ci-cd-for-ai.ts";

test("90% of 30 cases is 27 passes", () => {
  assert.equal(NEED, 27);
  assert.equal(passRate(27), 90);
  assert.equal(gate(27), true);
  assert.equal(gate(26), false);
});

test("the aha: near the threshold, three runs of one prompt do not agree", () => {
  assert.deepEqual(runPasses(DEFAULT_PASSES), [26, 27, 28]);
  assert.equal(runsPassing(DEFAULT_PASSES, 0), 2);
  assert.equal(passRate(26), 86.7);
});

test("a tolerance of 1 case lets 26 pass, and a real drop still fails", () => {
  assert.equal(needed(1), 26);
  assert.equal(runsPassing(DEFAULT_PASSES, 1), 3);
  assert.equal(runsPassing(MIN_PASSES, 1), 0);
  assert.equal(toleranceAt(6), 0);
  assert.equal(toleranceAt(7), 1);
});

test("runs stay inside 0 to 30 and the slider is clamped", () => {
  for (const r of runPasses(MAX_PASSES)) assert.ok(r <= CASES);
  assert.equal(clampPasses(100), MAX_PASSES);
  assert.equal(clampPasses(0), MIN_PASSES);
  assert.equal(clampPasses(Number.NaN), DEFAULT_PASSES);
});

test("failed cells match the passes", () => {
  for (let p = MIN_PASSES; p <= MAX_PASSES; p++) {
    const f = failedCells(p);
    assert.equal(f.length, CASES - p);
    assert.equal(new Set(f).size, f.length);
    for (const i of f) assert.ok(i >= 0 && i < CASES);
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ci-cd-for-ai");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Text has Bangla letters", () => {
  const all = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of all) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let p = MIN_PASSES; p <= MAX_PASSES; p++) {
      const chips = ciCdForAiChips(s, p);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(ciCdForAiChips(s, undefined).length >= 2);
  }
});

test("chips follow the slider", () => {
  assert.equal(ciCdForAiChips(3, 27)[0]?.value, "90%");
  assert.equal(ciCdForAiChips(3, 24)[0]?.value, "80%");
  assert.equal(ciCdForAiChips(6, 27)[0]?.value, "2 / 3");
  assert.equal(ciCdForAiChips(7, 27)[0]?.value, "3 / 3");
  assert.equal(ciCdForAiChips(7, 27)[3]?.value, "≥ 26 / 30");
});
