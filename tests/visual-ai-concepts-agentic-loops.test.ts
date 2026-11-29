import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-concepts-agentic-loops.ts";
import { aiConceptsAgenticLoopsChips } from "../lib/visuals/ai-concepts-agentic-loops-chips.ts";
import { HOOK_CAP, MAX_BUDGET_USD, MAX_TURNS, TURNS_AT_CAP, TURNS_WHEN_DONE, endReason, failingTests, hookDecision, stopHookActive, turnsSoFar } from "../lib/visuals/ai-concepts-agentic-loops.ts";

test("page numbers: 3 tool turns plus 1 final turn, max_turns 30, budget 5.00, hook cap 8", () => {
  assert.equal(TURNS_WHEN_DONE, 4);
  assert.equal(MAX_TURNS, 30);
  assert.equal(MAX_BUDGET_USD, "5.00");
  assert.equal(HOOK_CAP, 8);
});

test("the aha: tests that can pass end at 4 turns, tests that never pass need a stop rule", () => {
  assert.equal(turnsSoFar(7, false), 4);
  assert.equal(endReason(7, false), "success");
  assert.equal(turnsSoFar(7, true), TURNS_AT_CAP);
  assert.ok(TURNS_AT_CAP <= MAX_TURNS);
  assert.equal(endReason(7, true), "hook-cap");
  assert.equal(endReason(4, true), "none");
});

test("turns never go down as the steps go on", () => {
  for (const stuck of [false, true]) {
    let last = 0;
    for (let s = 0; s <= 7; s++) {
      assert.ok(turnsSoFar(s, stuck) >= last);
      last = turnsSoFar(s, stuck);
    }
  }
});

test("failing tests: 3 after the first run, 0 after the fix when they can pass", () => {
  assert.equal(failingTests(0, false), null);
  assert.equal(failingTests(1, false), 3);
  assert.equal(failingTests(3, false), 0);
  assert.equal(failingTests(3, true), 3);
});

test("the Stop hook allows a pass and blocks a fail; stop_hook_active follows the block", () => {
  assert.equal(hookDecision(5, false), "allow");
  assert.equal(hookDecision(6, true), "block");
  assert.equal(stopHookActive(6, true), true);
  assert.equal(stopHookActive(6, false), false);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-concepts-agentic-loops");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn?.length ?? 0) >= 3 && (DEF.learn?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.title.bn));
});

test("chips exist on every step for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiConceptsAgenticLoopsChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(aiConceptsAgenticLoopsChips(7, undefined)[0]?.value, "4 / 30");
  assert.equal(aiConceptsAgenticLoopsChips(7, false)[0]?.value, "4 / 30");
  assert.equal(aiConceptsAgenticLoopsChips(7, true)[0]?.value, "12 / 30");
  const c = aiConceptsAgenticLoopsChips(6, true);
  assert.equal(c.length, 4);
  assert.equal(c[2]?.value, "1 / 8");
  assert.equal(c[3]?.value, "true");
  assert.equal(aiConceptsAgenticLoopsChips(6, false)[3]?.value, "false");
});
