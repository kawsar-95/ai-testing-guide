import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-headless-ci.ts";
import { headlessCiChips } from "../lib/visuals/headless-ci-chips.ts";
import { ALLOW_RULE, EXAMPLE_LOG_MB, STDIN_LIMIT_MB, callsAsked, callsRun, logFits, outcome, stageAt } from "../lib/visuals/headless-ci.ts";

test("the page's numbers: 10 MB stdin cap and the scoped rule", () => {
  assert.equal(STDIN_LIMIT_MB, 10);
  assert.equal(ALLOW_RULE, "Bash(npm test)");
  assert.ok(logFits(10));
  assert.ok(!logFits(EXAMPLE_LOG_MB));
});

test("the aha: with dontAsk a call without an allow rule is denied", () => {
  assert.equal(outcome(true), "run");
  assert.equal(outcome(false), "denied");
  assert.equal(callsRun(4, true), 1);
  assert.equal(callsRun(4, false), 0);
  assert.equal(callsAsked(4), 1);
});

test("the stage state follows the steps", () => {
  assert.equal(stageAt(0, false).decision, null);
  assert.equal(stageAt(1, false).bare, true);
  assert.equal(stageAt(2, false).gate, true);
  assert.equal(stageAt(3, true).decision, "run");
  assert.equal(stageAt(5, false).json, true);
  assert.equal(stageAt(6, false).exit, true);
  assert.equal(stageAt(7, false).big, true);
  assert.equal(stageAt(7, false).gate, false);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "headless-ci");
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
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = headlessCiChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the rule switch", () => {
  assert.equal(headlessCiChips(0, undefined)[0]?.value, "10 MB");
  assert.equal(headlessCiChips(4, true)[1]?.value, "1 / 1");
  assert.equal(headlessCiChips(4, false)[1]?.value, "0 / 1");
  assert.equal(headlessCiChips(4, undefined)[1]?.value, "0 / 1");
  assert.equal(headlessCiChips(0, true)[1]?.value, "0 / 0");
});

test("exit code chip at steps 5 and 6, log size chip at step 7", () => {
  assert.equal(headlessCiChips(6, false)[2]?.value, "0 / ≠0");
  assert.equal(headlessCiChips(7, false)[2]?.value, "14 MB");
  assert.equal(headlessCiChips(3, false).length, 2);
});
