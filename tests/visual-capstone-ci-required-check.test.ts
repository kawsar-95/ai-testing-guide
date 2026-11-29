import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-capstone-ci-required-check.ts";
import { capstoneCiRequiredCheckChips } from "../lib/visuals/capstone-ci-required-check-chips.ts";
import { EXIT_FAIL, exitCode, mergeAllowed, sceneFor } from "../lib/visuals/capstone-ci-required-check.ts";

test("a failing case gives exit code 100, a clean run gives 0", () => {
  assert.equal(EXIT_FAIL, 100);
  assert.equal(exitCode(1), 100);
  assert.equal(exitCode(0), 0);
});

test("the aha: the same red run blocks only when the check is required", () => {
  assert.equal(mergeAllowed(100, true), false);
  assert.equal(mergeAllowed(100, false), true);
  assert.equal(mergeAllowed(0, true), true);
  assert.equal(mergeAllowed(0, false), true);
});

test("the scene grows step by step", () => {
  assert.equal(sceneFor(0, true).fastRan, false);
  assert.equal(sceneFor(1, true).fastRan, true);
  assert.equal(sceneFor(1, true).exit, null);
  assert.equal(sceneFor(2, true).exit, 100);
  assert.equal(sceneFor(2, true).allowed, null);
  assert.equal(sceneFor(3, true).allowed, false);
  assert.equal(sceneFor(3, false).allowed, true);
  assert.equal(sceneFor(4, true).commented, true);
  assert.equal(sceneFor(5, true).nightly, true);
  assert.equal(sceneFor(6, true).advice, true);
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "capstone-ci-required-check");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are 40 words or fewer and changed notes 8 or fewer", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of (s.changed ?? [])) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of (DEF.learn ?? [])) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, /[\u0980-\u09FF]/);
  }
  for (const s of DEF.steps) {
    assert.match(s.title.bn, /[\u0980-\u09FF]/);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = capstoneCiRequiredCheckChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch", () => {
  const on = capstoneCiRequiredCheckChips(3, true);
  const off = capstoneCiRequiredCheckChips(3, false);
  assert.equal(on[0]?.value, "100");
  assert.equal(on[1]?.value, "ON");
  assert.equal(on[2]?.value, "✗");
  assert.equal(off[1]?.value, "OFF");
  assert.equal(off[2]?.value, "✓");
  assert.equal(capstoneCiRequiredCheckChips(0, undefined)[2]?.value, "?");
});

test("the time chip shows the fast suite, then the nightly suite", () => {
  assert.equal(capstoneCiRequiredCheckChips(1, true)[3]?.value, "2 min");
  assert.equal(capstoneCiRequiredCheckChips(5, true)[3]?.value, "10 min");
});
