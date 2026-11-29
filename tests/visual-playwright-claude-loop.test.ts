import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-playwright-claude-loop.ts";
import { playwrightClaudeLoopChips } from "../lib/visuals/playwright-claude-loop-chips.ts";
import { bugsToFile, cells, failing, failuresAfterRun, healed, isGreen, LAST_STEP, passing, skipped, STEP, totalAt, TOTAL_TESTS } from "../lib/visuals/playwright-claude-loop.ts";

test("no tests exist until the generator has written them", () => {
  assert.equal(totalAt(STEP.explore), 0);
  assert.equal(totalAt(STEP.plan), 0);
  assert.equal(totalAt(STEP.generate), TOTAL_TESTS);
  assert.equal(TOTAL_TESTS, 10);
});

test("after the run: failures = locator breaks + product bugs", () => {
  assert.equal(failuresAfterRun(false), 1);
  assert.equal(failuresAfterRun(true), 2);
  assert.equal(failing(STEP.run, false), 1);
  assert.equal(failing(STEP.run, true), 2);
  assert.equal(passing(STEP.run, false), 9);
  assert.equal(passing(STEP.run, true), 8);
});

test("the aha: no bug goes green 10 of 10, a bug leaves 9 passing and 1 skipped", () => {
  assert.equal(passing(LAST_STEP, false), 10);
  assert.equal(skipped(LAST_STEP, false), 0);
  assert.equal(isGreen(LAST_STEP, false), true);
  assert.equal(passing(LAST_STEP, true), 9);
  assert.equal(skipped(LAST_STEP, true), 1);
  assert.equal(bugsToFile(LAST_STEP, true), 1);
  assert.equal(bugsToFile(LAST_STEP, false), 0);
  assert.equal(healed(LAST_STEP, true), 1);
  assert.equal(healed(LAST_STEP, false), 1);
});

test("the healer skips the test of a product bug, it only patches the locator", () => {
  const heal = cells(STEP.heal, true);
  assert.equal(heal.filter((c) => c === "patched").length, 1);
  assert.equal(heal.filter((c) => c === "skipped").length, 1);
  assert.equal(cells(STEP.heal, false).filter((c) => c === "skipped").length, 0);
  assert.equal(isGreen(STEP.heal, false), false);
});

test("cells always number 10 and no step has a negative count", () => {
  for (let s = 0; s <= LAST_STEP; s++) {
    for (const bug of [false, true]) {
      assert.equal(cells(s, bug).length, TOTAL_TESTS);
      assert.ok(passing(s, bug) >= 0 && passing(s, bug) <= totalAt(s));
    }
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "playwright-claude-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla letters", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist on every step and for both switch values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = playwrightClaudeLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the product bug switch", () => {
  assert.equal(playwrightClaudeLoopChips(0, undefined)[0]?.value, "0 / 0");
  assert.equal(playwrightClaudeLoopChips(3, false)[0]?.value, "9 / 10");
  assert.equal(playwrightClaudeLoopChips(3, true)[0]?.value, "8 / 10");
  assert.equal(playwrightClaudeLoopChips(6, false)[0]?.value, "10 / 10");
  assert.equal(playwrightClaudeLoopChips(6, true)[0]?.value, "9 / 10");
  assert.equal(playwrightClaudeLoopChips(6, true)[1]?.value, "1");
  assert.equal(playwrightClaudeLoopChips(6, true)[2]?.value, "1");
  assert.equal(playwrightClaudeLoopChips(6, false)[2]?.value, "0");
});
