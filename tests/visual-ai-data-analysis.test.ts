import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-data-analysis.ts";
import { aiDataAnalysisChips } from "../lib/visuals/ai-data-analysis-chips.ts";
import { AI_GROUPS, BLANK_DROPPED, FAILED_TOTAL, ROWS, barsAt, gap, groupSum, handCount, newRows, wrongShipped } from "../lib/visuals/ai-data-analysis.ts";

test("the aha: the AI groups sum to 58, less than the 62 failures in the raw file", () => {
  assert.equal(AI_GROUPS.reduce((t, b) => t + b.n, 0), 58);
  assert.equal(FAILED_TOTAL, 62);
  assert.equal(FAILED_TOTAL - groupSum(4, true), BLANK_DROPPED);
  assert.equal(ROWS, 500);
});

test("after the check and the fix the groups sum to the total", () => {
  assert.equal(groupSum(6, true), FAILED_TOTAL);
  assert.equal(barsAt(6, true).length, AI_GROUPS.length + 1);
  assert.equal(gap(6, true), 0);
});

test("with the check off the wrong count stays and is shipped", () => {
  assert.equal(groupSum(6, false), 58);
  assert.equal(handCount(5, false), null);
  assert.equal(gap(6, false), null);
  assert.equal(wrongShipped(6, false), true);
  assert.equal(wrongShipped(6, true), false);
});

test("there is no chart before the answer step", () => {
  for (let s = 0; s < 4; s++) assert.equal(barsAt(s, true).length, 0);
  assert.equal(groupSum(3, true), 0);
});

test("a new export adds 40 rows after the chart was made", () => {
  assert.equal(newRows(6), 0);
  assert.equal(newRows(7), 40);
});

test("the DEF has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "ai-data-analysis");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const n = (s.changed ?? []).length;
    assert.ok(n >= 1 && n <= 2);
  }
});

test("every learn step is in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise];
  if (DEF.recap) texts.push(DEF.recap);
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.bn);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiDataAnalysisChips(s, live);
      assert.ok(chips.length >= 2 === (s >= 4) || chips.length >= 1);
      assert.ok(chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the check switch", () => {
  assert.equal(aiDataAnalysisChips(4, undefined)[1]?.value, "58 / ?");
  assert.equal(aiDataAnalysisChips(5, true)[1]?.value, "58 / 62");
  assert.equal(aiDataAnalysisChips(5, true)[2]?.value, "4");
  assert.equal(aiDataAnalysisChips(6, true)[1]?.value, "62 / 62");
  assert.equal(aiDataAnalysisChips(6, true)[2]?.value, "0");
  assert.equal(aiDataAnalysisChips(6, false)[1]?.value, "58 / ?");
  assert.equal(aiDataAnalysisChips(6, false)[2]?.value, "?");
  assert.equal(aiDataAnalysisChips(7, true).length, 4);
  assert.equal(aiDataAnalysisChips(7, true)[3]?.value, "+40");
});
