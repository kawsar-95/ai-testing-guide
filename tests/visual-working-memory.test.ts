import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-working-memory.ts";
import { workingMemoryChips } from "../lib/visuals/working-memory-chips.ts";
import { fits, freeTokens, k, MAX_TOKENS, ruleInWindow, tokensAfterRule, toolsShare, usedTokens, WINDOW } from "../lib/visuals/working-memory.ts";

test("used is the sum of the parts and free is window minus used", () => {
  assert.equal(usedTokens(0, false), 7500);
  assert.equal(usedTokens(5, false), 177500);
  assert.equal(freeTokens(5, false), WINDOW - 177500);
});

test("the aha: many tools leave less free space at every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) assert.ok(freeTokens(s, true) < freeTokens(s, false));
  assert.equal(usedTokens(0, true), 27500);
});

test("used grows from step 0 to 5, and the new session is empty again", () => {
  for (let s = 1; s <= 5; s++) assert.ok(usedTokens(s, false) >= usedTokens(s - 1, false));
  assert.equal(usedTokens(6, false), usedTokens(0, false));
});

test("near the limit: few tools fit, many tools do not (used + max_tokens > window)", () => {
  assert.equal(fits(5, false), true);
  assert.equal(fits(5, true), false);
  assert.ok(usedTokens(5, true) + MAX_TOKENS > WINDOW);
});

test("the tools share is bigger with many tools", () => {
  assert.equal(toolsShare(0, false), 53);
  assert.equal(toolsShare(0, true), 87);
});

test("the early rule drifts away and is gone in the new session", () => {
  assert.equal(ruleInWindow(4), true);
  assert.equal(ruleInWindow(6), false);
  assert.ok((tokensAfterRule(5, false) ?? 0) > (tokensAfterRule(1, false) ?? 0));
  assert.equal(tokensAfterRule(6, false), null);
  assert.equal(k(177500), "177.5k");
  assert.equal(k(4000), "4k");
});

test("the chips follow the tools switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = workingMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(workingMemoryChips(0, undefined)[0]?.value, "7.5k / 200k");
  assert.equal(workingMemoryChips(0, true)[0]?.value, "27.5k / 200k");
  assert.equal(workingMemoryChips(5, true)[1]?.value, "2.5k");
  assert.equal(workingMemoryChips(6, false).length, 3);
});

test("the def has 5 to 8 steps, the right id, and captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "working-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, /[\u0980-\u09FF]/);
  }
  for (const s of DEF.steps) assert.match(s.body.bn, /[\u0980-\u09FF]/);
});
