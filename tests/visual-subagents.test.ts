import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-subagents.ts";
import { subagentsChips } from "../lib/visuals/subagents-chips.ts";
import { clampSubagents, contextRatio, leadContextK, leadK, singleAgentK, SUMMARY_K, TASK_K, totalSoFarK, totalTokensK, WORK_K } from "../lib/visuals/subagents.ts";

test("the aha: with 3 subagents the lead holds 6k, one agent would hold 63k, the total is 66k", () => {
  assert.equal(leadContextK(3), 6);
  assert.equal(singleAgentK(3), 63);
  assert.equal(totalTokensK(3), 66);
});

test("lead_ctx = task + n x summary and total = lead_ctx + n x work", () => {
  for (let n = 1; n <= 5; n++) {
    assert.equal(leadContextK(n), TASK_K + n * SUMMARY_K);
    assert.equal(totalTokensK(n), leadContextK(n) + n * WORK_K);
  }
});

test("the lead's context stays far below the single agent's, while the total rises with n", () => {
  let last = 0;
  for (let n = 1; n <= 5; n++) {
    assert.ok(leadContextK(n) < singleAgentK(n));
    assert.ok(totalTokensK(n) > leadContextK(n));
    assert.ok(totalTokensK(n) > last);
    last = totalTokensK(n);
  }
  assert.ok(contextRatio(5) > contextRatio(1));
});

test("the lead's context grows only when the summaries return", () => {
  assert.equal(leadK(2, 4), TASK_K);
  assert.equal(leadK(3, 4), TASK_K + 4);
  assert.equal(totalSoFarK(0, 4), TASK_K);
  assert.equal(totalSoFarK(6, 4), totalTokensK(4));
});

test("clampSubagents keeps 1 to 5 and falls back to 3", () => {
  assert.equal(clampSubagents(0), 1);
  assert.equal(clampSubagents(9), 5);
  assert.equal(clampSubagents("x"), 3);
  assert.equal(clampSubagents(4.4), 4);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "subagents");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  for (const s of DEF.steps) assert.match(s.body.bn, /[\u0980-\u09FF]/);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4, 5]) {
      const chips = subagentsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(subagentsChips(6, 3)[0]?.value, "6k");
  assert.equal(subagentsChips(6, 3)[1]?.value, "3 / 5");
  assert.equal(subagentsChips(6, 3)[2]?.value, "66k");
  assert.equal(subagentsChips(6, 5)[2]?.value, "108k");
  assert.equal(subagentsChips(6, 1)[2]?.value, "24k");
  assert.equal(subagentsChips(0, 3).length, 2);
});
