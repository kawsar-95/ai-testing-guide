import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-bluesky-post-to-screen.ts";
import { blueskyPostToScreenChips } from "../lib/visuals/bluesky-post-to-screen-chips.ts";
import {
  DEFAULT_LIKERS,
  HANDLE_AFTER,
  HANDLE_BEFORE,
  MAX_LIKERS,
  PDS_COST_USD,
  REPOS_PER_PDS,
  clampLikers,
  handleAt,
  likeRecords,
  likesCounted,
  likesOnScreen,
  reposHoldingTotal,
} from "../lib/visuals/bluesky-post-to-screen.ts";

const HAS_BANGLA = /[\u0980-\u09FF]/;

test("the page's numbers: 6 million repos on one PDS, about 150 USD a month", () => {
  assert.equal(REPOS_PER_PDS, 6_000_000);
  assert.equal(PDS_COST_USD, 150);
});

test("the aha: likes are counted from many repos, and no repo stores the total", () => {
  assert.equal(likeRecords(4, 5), 5);
  assert.equal(likesCounted(5, 5), 5);
  assert.equal(likesOnScreen(6, 5), 5);
  assert.equal(reposHoldingTotal(), 0);
});

test("nothing is counted before the like is written, and the count shows only at the feed", () => {
  for (let s = 0; s < 4; s++) assert.equal(likeRecords(s, 7), 0);
  assert.equal(likesCounted(4, 7), 0);
  assert.equal(likesOnScreen(5, 7), 0);
  assert.equal(likesOnScreen(7, 7), 7);
});

test("the slider value is clamped to 0..20 and the start is 3", () => {
  assert.equal(DEFAULT_LIKERS, 3);
  assert.equal(clampLikers(undefined), 3);
  assert.equal(clampLikers(-4), 0);
  assert.equal(clampLikers(99), MAX_LIKERS);
  assert.equal(clampLikers(6.4), 6);
});

test("the handle changes at the last step, the DID is not part of the change", () => {
  assert.equal(handleAt(6), HANDLE_BEFORE);
  assert.equal(handleAt(7), HANDLE_AFTER);
  assert.notEqual(HANDLE_BEFORE, HANDLE_AFTER);
});

test("the def has 5 to 8 steps, the right id, and captions of at most 40 words", () => {
  assert.equal(DEF.id, "bluesky-post-to-screen");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla and every learn step is in range", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  for (const t of texts) assert.ok(t.en && HAS_BANGLA.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: MAX_LIKERS + 1 }, (_, i) => i)]) {
      const chips = blueskyPostToScreenChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && HAS_BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider from the like step on", () => {
  assert.equal(blueskyPostToScreenChips(4, 9)[0]?.value, "9");
  assert.equal(blueskyPostToScreenChips(5, 9)[1]?.value, "9");
  assert.equal(blueskyPostToScreenChips(5, 0)[1]?.value, "0");
  assert.equal(blueskyPostToScreenChips(5, undefined)[1]?.value, "3");
  assert.equal(blueskyPostToScreenChips(5, 9)[2]?.value, "0");
  assert.equal(blueskyPostToScreenChips(0, 9)[0]?.value, "6 million");
});
