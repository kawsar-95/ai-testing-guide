import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-model-comparison-categories.ts";
import { modelComparisonCategoriesChips } from "../lib/visuals/model-comparison-categories-chips.ts";
import {
  CASES,
  CATEGORY_IDS,
  categoryScore,
  delta,
  fmt,
  fmtDelta,
  isWeak,
  overallScore,
  runFor,
  shownScore,
  totalCases,
} from "../lib/visuals/model-comparison-categories.ts";

test("the page table: cases and scores per category", () => {
  assert.deepEqual(CASES, { short: 12, policy: 18, multihop: 10 });
  assert.equal(totalCases(), 40);
  assert.deepEqual([categoryScore("sonnet", "multihop"), categoryScore("haiku", "multihop"), categoryScore("luna", "multihop")], [91, 68, 55]);
  assert.deepEqual([categoryScore("sonnet", "policy"), categoryScore("haiku", "policy"), categoryScore("luna", "policy")], [95, 94, 72]);
});

test("the aha: haiku overall 0.88 looks fine, its multi-hop 0.68 does not", () => {
  assert.equal(overallScore("sonnet"), 95);
  assert.equal(overallScore("haiku"), 88);
  assert.equal(overallScore("luna"), 73);
  assert.equal(isWeak(overallScore("haiku")), false);
  assert.equal(isWeak(categoryScore("haiku", "multihop")), true);
  assert.ok(overallScore("haiku") - categoryScore("haiku", "multihop") >= 20);
});

test("overall is the case-weighted average of the categories", () => {
  for (const m of ["sonnet", "haiku", "luna"] as const) {
    const sum = CATEGORY_IDS.reduce((s, c) => s + CASES[c] * categoryScore(m, c), 0);
    assert.equal(overallScore(m), Math.round(sum / 40));
  }
});

test("the example re-run moves sonnet multi-hop by -0.12 and overall by only -0.03", () => {
  assert.equal(runFor(4, "sonnet"), "first");
  assert.equal(runFor(5, "sonnet"), "rerun");
  assert.equal(runFor(5, "haiku"), "first");
  assert.equal(shownScore(5, "sonnet", "multihop"), 79);
  assert.equal(delta("sonnet", "multihop"), -12);
  assert.equal(delta("sonnet", "overall"), -3);
  assert.equal(delta("haiku", "multihop"), 0);
  assert.equal(fmtDelta(-12), "\u22120.12");
  assert.equal(fmt(79), "0.79");
});

test("the def has 5 to 8 steps, the right id, captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "model-comparison-categories");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = modelComparisonCategoriesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the view switch", () => {
  assert.equal(modelComparisonCategoriesChips(0, undefined)[0]?.value, "50");
  assert.equal(modelComparisonCategoriesChips(3, false)[1]?.value, "0.88");
  assert.equal(modelComparisonCategoriesChips(3, true)[1]?.value, "0.68");
  assert.equal(modelComparisonCategoriesChips(3, undefined)[1]?.value, "0.68");
  assert.equal(modelComparisonCategoriesChips(2, undefined)[1]?.value, "0.88");
});

test("after the re-run the sonnet chip shows the old and new score", () => {
  assert.equal(modelComparisonCategoriesChips(5, true)[2]?.value, "0.91 \u2192 0.79");
  assert.equal(modelComparisonCategoriesChips(5, false)[2]?.value, "0.95 \u2192 0.92");
  assert.equal(modelComparisonCategoriesChips(6, true)[2]?.value, "0.91 \u2192 0.79 (\u22120.12)");
});
