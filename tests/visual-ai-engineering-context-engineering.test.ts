import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-engineering-context-engineering.ts";
import { aiEngineeringContextEngineeringChips as chipsFor } from "../lib/visuals/ai-engineering-context-engineering-chips.ts";
import {
  DEFAULT_PAGES, ENDPOINT_PAGES, LAST_STEP, MAX_PAGES, WINDOW_TOKENS, blocks, cachedShare, costUsd, overflowBy, prefixTokens, specPages, totalTokens,
} from "../lib/visuals/ai-engineering-context-engineering.ts";

test("the first version overflows the window", () => {
  assert.equal(DEFAULT_PAGES, 300);
  assert.equal(totalTokens(0, 300), 190500);
  assert.ok(overflowBy(1, 300) > 0);
  assert.equal(overflowBy(1, 0), 0);
});

test("the story is first at the start, last at step 3", () => {
  assert.equal(blocks(0, 300)[0]?.id, "story");
  assert.equal(blocks(3, 300).at(-1)?.id, "story");
  assert.equal(blocks(2, 300)[0]?.id, "system");
});

test("the aha: the rebuilt prompt is tiny, cached share rises, cost falls", () => {
  assert.equal(totalTokens(4, 300), 4500);
  assert.ok(totalTokens(4, 300) < WINDOW_TOKENS);
  assert.equal(cachedShare(1, 300), 0);
  assert.equal(cachedShare(4, 300), 44);
  assert.ok(costUsd(4, 300) < costUsd(3, 300) / 10);
});

test("cached share is prefix / total", () => {
  for (let s = 0; s <= LAST_STEP; s++) {
    assert.equal(cachedShare(s, 300), Math.round((prefixTokens(s, 300) / totalTokens(s, 300)) * 100));
  }
});

test("a timestamp on top breaks the cache at the last step", () => {
  assert.equal(blocks(LAST_STEP, 300)[0]?.id, "timestamp");
  assert.equal(prefixTokens(LAST_STEP, 300), 0);
  assert.equal(cachedShare(LAST_STEP, 300), 0);
  assert.ok(costUsd(LAST_STEP, 300) > costUsd(6, 300));
});

test("on demand loading caps the spec at the wanted endpoints", () => {
  assert.equal(specPages(3, 300), 300);
  assert.equal(specPages(4, 300), ENDPOINT_PAGES);
  assert.equal(specPages(4, 2), 2);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 100, 250, MAX_PAGES]) {
      const chips = chipsFor(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the slider changes the chips", () => {
  assert.equal(chipsFor(0, undefined)[0]?.value, "190,500 / 128,000");
  assert.equal(chipsFor(0, 0)[0]?.value, "40,500 / 128,000");
  assert.notEqual(chipsFor(0, 300)[2]?.value, chipsFor(0, 100)[2]?.value);
  assert.equal(chipsFor(7, 300)[1]?.value, "0%");
});

test("the def has 5 to 8 steps, short captions and a valid id", () => {
  assert.equal(DEF.id, "ai-engineering-context-engineering");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
