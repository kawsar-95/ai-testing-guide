import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-playwright-ui-actionability.ts";
import { playwrightUiActionabilityChips } from "../lib/visuals/playwright-ui-actionability-chips.ts";
import {
  ASSERT_TIMEOUT_S,
  CHECK_IDS,
  READY_MAX,
  READY_MIN,
  assertionPasses,
  checkState,
  checksPassed,
  elapsedAt,
  matchesAt,
  messageVisible,
  readyOf,
  timedOut,
} from "../lib/visuals/playwright-ui-actionability.ts";

test("the page's numbers: 6 click checks and a 5 second assertion timeout", () => {
  assert.equal(CHECK_IDS.length, 6);
  assert.equal(ASSERT_TIMEOUT_S, 5);
});

test("the aha: ready at 4 s passes, ready at 6 s fails after 5 s", () => {
  assert.equal(assertionPasses(4), true);
  assert.equal(assertionPasses(5), true);
  assert.equal(assertionPasses(6), false);
  assert.equal(timedOut(7, 4), false);
  assert.equal(timedOut(7, 6), true);
  assert.equal(elapsedAt(7, 6), 5);
  assert.equal(elapsedAt(7, 4), 4);
});

test("a locator is strict: two matches at first, then one", () => {
  assert.equal(matchesAt(0), 2);
  assert.equal(matchesAt(1), 2);
  assert.equal(matchesAt(2), 1);
  assert.equal(checkState("one", 1, 4), "fail");
  assert.equal(checksPassed(1, 4), 0);
});

test("the click waits for stable and not covered, then all six checks pass", () => {
  assert.equal(checkState("stable", 3, 6), "wait");
  assert.equal(checkState("covered", 4, 6), "wait");
  assert.equal(checksPassed(5, 6), 6);
  assert.equal(checksPassed(2, 0), 6);
  for (let ready = READY_MIN; ready <= READY_MAX; ready++) {
    let last = 0;
    for (let s = 2; s <= 5; s++) {
      assert.ok(checksPassed(s, ready) >= last);
      last = checksPassed(s, ready);
    }
    assert.equal(checksPassed(5, ready), 6);
  }
});

test("the message shows when the clock reaches the ready time", () => {
  assert.equal(messageVisible(6, 2), true);
  assert.equal(messageVisible(6, 6), false);
  assert.equal(messageVisible(7, 4), true);
  assert.equal(messageVisible(7, 7), false);
});

test("the slider value is clamped to 0 to 8 whole seconds", () => {
  assert.equal(readyOf(undefined), 4);
  assert.equal(readyOf(-3), READY_MIN);
  assert.equal(readyOf(99), READY_MAX);
  assert.equal(readyOf(3.4), 3);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let live = READY_MIN; live <= READY_MAX; live++) {
      const chips = playwrightUiActionabilityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(playwrightUiActionabilityChips(0, undefined)[0]?.value, "2");
  assert.equal(playwrightUiActionabilityChips(2, 4)[0]?.value, "1");
  assert.equal(playwrightUiActionabilityChips(5, 4)[1]?.value, "6 / 6");
  assert.equal(playwrightUiActionabilityChips(7, 4)[2]?.value, "4 / 5 s");
  assert.equal(playwrightUiActionabilityChips(7, 6)[2]?.value, "5 / 5 s");
  assert.equal(playwrightUiActionabilityChips(7, 8)[2]?.value, "5 / 5 s");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "playwright-ui-actionability");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
