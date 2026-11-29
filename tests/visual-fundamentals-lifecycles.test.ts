import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-lifecycles.ts";
import { fundamentalsLifecyclesChips } from "../lib/visuals/fundamentals-lifecycles-chips.ts";
import { activeAt, codeExists, dotAt, linkState, seenFailing, SAMPLE_TURNS, testsWritten, turnsDone, verdictAt } from "../lib/visuals/fundamentals-lifecycles.ts";

test("test first: the test fails before the code, then passes", () => {
  assert.equal(verdictAt(0, true), "none");
  assert.equal(verdictAt(1, true), "fail");
  assert.equal(codeExists(1, true), false);
  assert.equal(codeExists(2, true), true);
  assert.equal(verdictAt(3, true), "pass");
});

test("the aha: code first never sees the test fail", () => {
  for (let s = 0; s <= 6; s++) {
    assert.equal(verdictAt(s, false), "pass");
    assert.equal(seenFailing(s, false), 0);
  }
  assert.equal(codeExists(0, false), true);
  assert.equal(seenFailing(1, true), 1);
  assert.equal(seenFailing(6, true), SAMPLE_TURNS);
});

test("turns and tests grow with the steps", () => {
  let lastTurns = 0;
  let lastTests = 0;
  for (let s = 0; s <= 6; s++) {
    assert.ok(turnsDone(s) >= lastTurns);
    assert.ok(testsWritten(s) >= lastTests);
    lastTurns = turnsDone(s);
    lastTests = testsWritten(s);
  }
  assert.equal(turnsDone(4), 1);
  assert.equal(turnsDone(6), 3);
  assert.equal(testsWritten(6), 3);
});

test("the active object follows test, code, test, refactor", () => {
  assert.equal(activeAt(0), "test");
  assert.equal(activeAt(2), "code");
  assert.equal(activeAt(4), "refactor");
});

test("the dot and link states follow the mode", () => {
  assert.deepEqual(dotAt(2, true), { link: 1, reverse: false });
  assert.equal(dotAt(2, false), null);
  assert.equal(linkState(1, 1, true), "idle");
  assert.equal(linkState(1, 1, false), "response");
  assert.equal(linkState(2, 4, true), "request");
  assert.equal(linkState(3, 6, true), "response");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-lifecycles");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips follow the toggle on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = fundamentalsLifecyclesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(fundamentalsLifecyclesChips(1, undefined)[2]?.value, "1 / 1");
  assert.equal(fundamentalsLifecyclesChips(1, true)[2]?.value, "1 / 1");
  assert.equal(fundamentalsLifecyclesChips(1, false)[2]?.value, "0 / 1");
  assert.equal(fundamentalsLifecyclesChips(6, true)[0]?.value, "3");
  assert.equal(fundamentalsLifecyclesChips(6, false)[2]?.value, "0 / 3");
});
