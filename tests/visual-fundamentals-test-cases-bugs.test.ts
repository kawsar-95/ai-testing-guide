import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-test-cases-bugs.ts";
import { fundamentalsTestCasesBugsChips } from "../lib/visuals/fundamentals-test-cases-bugs-chips.ts";
import { BUGS_TOTAL, LAST_STEP, STATE_IDS, TRANSITIONS, canMove, closedCount, isClosed, movesSoFar, retestRuns, stateAt, visitedStates } from "../lib/visuals/fundamentals-test-cases-bugs.ts";

test("the moves are the page's diagram", () => {
  assert.deepEqual(TRANSITIONS.new, ["open", "rejected"]);
  assert.deepEqual(TRANSITIONS.open, ["fixed", "deferred"]);
  assert.deepEqual(TRANSITIONS.fixed, ["retest"]);
  assert.deepEqual(TRANSITIONS.retest, ["closed", "reopen"]);
  assert.deepEqual(TRANSITIONS.reopen, ["fixed"]);
  assert.equal(canMove("fixed", "closed"), false);
});

test("the aha: Fixed is not Closed, only a passing retest closes", () => {
  assert.equal(stateAt(2, true), "fixed");
  assert.equal(isClosed(2, true), false);
  assert.equal(isClosed(3, true), false);
  assert.equal(stateAt(4, true), "closed");
  assert.equal(isClosed(4, true), true);
  assert.equal(stateAt(4, false), "reopen");
  assert.equal(isClosed(4, false), false);
  assert.equal(closedCount(5, false), 0);
  assert.equal(BUGS_TOTAL, 1);
});

test("every move the stage makes is allowed by the diagram", () => {
  for (const passes of [true, false]) {
    for (let s = 0; s <= LAST_STEP; s++) {
      for (const [from, to] of movesSoFar(s, passes)) assert.ok(canMove(from, to), `${from} to ${to}`);
    }
  }
});

test("a failed retest goes Reopen then back to Fixed", () => {
  assert.deepEqual([3, 4, 5].map((s) => stateAt(s, false)), ["retest", "reopen", "fixed"]);
  assert.deepEqual([3, 4, 5].map((s) => stateAt(s, true)), ["retest", "closed", "closed"]);
  assert.ok(visitedStates(5, false).includes("reopen"));
  assert.ok(!visitedStates(5, true).includes("reopen"));
});

test("the last step shows Rejected and Deferred", () => {
  assert.equal(stateAt(LAST_STEP, true), "rejected");
  const seen = visitedStates(LAST_STEP, true);
  assert.ok(seen.includes("rejected") && seen.includes("deferred"));
  assert.equal(retestRuns(LAST_STEP), 0);
  assert.equal(retestRuns(3), 0);
  assert.equal(retestRuns(4), 1);
  assert.equal(STATE_IDS.length, 8);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-test-cases-bugs");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)])];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = fundamentalsTestCasesBugsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values at the retest result", () => {
  assert.equal(fundamentalsTestCasesBugsChips(4, true)[0]?.value, "Closed");
  assert.equal(fundamentalsTestCasesBugsChips(4, true)[2]?.value, "1 / 1");
  assert.equal(fundamentalsTestCasesBugsChips(4, false)[0]?.value, "Reopen");
  assert.equal(fundamentalsTestCasesBugsChips(4, false)[2]?.value, "0 / 1");
  assert.equal(fundamentalsTestCasesBugsChips(4, undefined)[0]?.value, "Closed");
  assert.equal(fundamentalsTestCasesBugsChips(2, true)[2]?.value, "0 / 1");
  assert.equal(fundamentalsTestCasesBugsChips(4, false)[1]?.value, "1");
});
