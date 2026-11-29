import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-playwright-with-claude.ts";
import { playwrightWithClaudeChips } from "../lib/visuals/playwright-with-claude-chips.ts";
import { BROWSER_LAUNCHES, LAST_STEP, contextsFor, cookiesA, cookiesSeenByB, pagesFor, testBPasses } from "../lib/visuals/playwright-with-claude.ts";

test("the browser is shared: one launch", () => {
  assert.equal(BROWSER_LAUNCHES, 1);
});

test("isolated: one context per test, shared: one context for both", () => {
  assert.equal(contextsFor(0, false), 0);
  assert.equal(contextsFor(1, false), 2);
  assert.equal(contextsFor(1, true), 1);
});

test("each context has a page from step 2", () => {
  assert.equal(pagesFor(1), 0);
  assert.equal(pagesFor(2), 2);
});

test("the aha: B sees 0 cookies isolated, A's cookies shared", () => {
  assert.equal(cookiesA(3), 1);
  assert.equal(cookiesSeenByB(3, false), 0);
  assert.equal(cookiesSeenByB(3, true), 1);
  assert.equal(cookiesSeenByB(2, true), 0);
});

test("the same test B passes isolated and fails shared", () => {
  assert.equal(testBPasses(4, false), true);
  assert.equal(testBPasses(4, true), false);
});

test("the def has 5 to 8 steps, the right id, short captions", () => {
  assert.equal(DEF.id, "playwright-with-claude");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = playwrightWithClaudeChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(playwrightWithClaudeChips(4, false)[1]?.value, "0");
  assert.equal(playwrightWithClaudeChips(4, true)[1]?.value, "1");
  assert.equal(playwrightWithClaudeChips(4, false)[3]?.value, "✓");
  assert.equal(playwrightWithClaudeChips(4, true)[3]?.value, "✗");
  assert.equal(playwrightWithClaudeChips(4, false)[0]?.value, "2");
});
