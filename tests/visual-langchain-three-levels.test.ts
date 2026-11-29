import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-langchain-three-levels.ts";
import { langchainThreeLevelsChips } from "../lib/visuals/langchain-three-levels-chips.ts";
import {
  BUGS,
  CHAIN_STEPS,
  FAST_SUITE_MODEL_CALLS,
  TRACE_RUNS,
  culpritRun,
  failingLevels,
  failingStepTests,
  levelStatus,
  levelsBuilt,
  parseBug,
  stepTestStatus,
} from "../lib/visuals/langchain-three-levels.ts";

test("the aha: a step bug fails levels 1-3, a wiring bug 2-3, an app call bug only 3", () => {
  assert.deepEqual(failingLevels("step"), [1, 2, 3]);
  assert.deepEqual(failingLevels("wiring"), [2, 3]);
  assert.deepEqual(failingLevels("app"), [3]);
});

test("only a step bug fails a step test; wiring and app bugs pass every step test", () => {
  assert.equal(failingStepTests("step").length, 1);
  assert.equal(failingStepTests("wiring").length, 0);
  assert.equal(failingStepTests("app").length, 0);
  for (let i = 0; i < CHAIN_STEPS.length; i++) assert.equal(stepTestStatus(i, 5, "wiring"), "pass");
});

test("the fast suite makes no model call and the trace has one run per step", () => {
  assert.equal(FAST_SUITE_MODEL_CALLS, 0);
  assert.equal(TRACE_RUNS, CHAIN_STEPS.length);
});

test("each bug has a different first bad run", () => {
  const culprits = BUGS.map((b) => culpritRun(b));
  assert.equal(new Set(culprits).size, 3);
  for (const c of culprits) assert.ok(c >= 0 && c < TRACE_RUNS);
});

test("levels are drawn one by one, pass before the bug, and show results at step 5", () => {
  assert.equal(levelsBuilt(0), 0);
  assert.equal(levelsBuilt(3), 3);
  assert.equal(levelStatus(2, 1, "step"), "none");
  assert.equal(levelStatus(3, 3, "step"), "pass");
  assert.equal(levelStatus(3, 4, "app"), "idle");
  assert.equal(levelStatus(1, 5, "app"), "pass");
  assert.equal(levelStatus(3, 5, "app"), "fail");
  assert.equal(levelStatus(2, 5, "wiring"), "fail");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "langchain-three-levels");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips exist for every step and every bug", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "step", "wiring", "app"]) {
      const chips = langchainThreeLevelsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the bug place", () => {
  const find = (s: number, live: string, label: string) => langchainThreeLevelsChips(s, live).find((c) => c.label.en === label)?.value;
  assert.equal(find(5, "step", "Levels failing"), "3 / 3");
  assert.equal(find(5, "wiring", "Levels failing"), "2 / 3");
  assert.equal(find(5, "app", "Levels failing"), "1 / 3");
  assert.equal(find(5, "step", "Step tests failing"), "1 / 4");
  assert.equal(find(5, "app", "Step tests failing"), "0 / 4");
  assert.equal(find(3, "step", "Levels failing"), "0 / 3");
  assert.equal(find(6, "app", "Model calls"), "0");
  assert.equal(find(6, "app", "Trace runs"), "4");
  assert.equal(langchainThreeLevelsChips(6, "app").length, 4);
});

test("an unknown live value falls back to a step bug", () => {
  assert.equal(parseBug(42), "step");
  assert.equal(langchainThreeLevelsChips(5, null)[0]?.value, "3 / 3");
});
