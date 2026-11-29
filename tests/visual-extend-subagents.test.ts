import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-extend-subagents.ts";
import { extendSubagentsChips } from "../lib/visuals/extend-subagents-chips.ts";
import {
  BASE_TOKENS,
  DEPTH,
  LIMIT,
  MAX_N,
  MIN_N,
  READ_TOKENS,
  REPORT_TOKENS,
  clampN,
  depthAt,
  failed,
  failedAt,
  floodTokens,
  mainTokens,
  readTokens,
  running,
  runningAt,
  shownCubes,
} from "../lib/visuals/extend-subagents.ts";

test("the page's limits: 20 at once, depth 3", () => {
  assert.equal(LIMIT, 20);
  assert.equal(DEPTH, 3);
  assert.equal(depthAt(5), 3);
  assert.equal(depthAt(4), 0);
});

test("running is capped at 20 and the rest fail", () => {
  assert.equal(running(20), 20);
  assert.equal(running(21), 20);
  assert.equal(failed(20), 0);
  assert.equal(failed(21), 1);
  assert.equal(failed(22), 2);
  assert.equal(failedAt(5, 22), 0);
  assert.equal(failedAt(6, 22), 2);
});

test("clampN keeps the slider in range and handles bad input", () => {
  assert.equal(clampN(0), MIN_N);
  assert.equal(clampN(99), MAX_N);
  assert.equal(clampN("x"), 3);
  assert.equal(shownCubes(1), 1);
  assert.equal(shownCubes(22), 3);
});

test("the aha: the main context holds reports, not the reads", () => {
  assert.equal(mainTokens(3, 3), BASE_TOKENS + 3 * REPORT_TOKENS);
  assert.equal(readTokens(3, 3), 3 * READ_TOKENS);
  assert.ok(mainTokens(3, 3) < readTokens(3, 3));
  assert.ok(mainTokens(3, 3) < floodTokens(3, 3));
  assert.equal(mainTokens(2, 3), BASE_TOKENS);
});

test("nothing runs before the spawn step", () => {
  assert.equal(runningAt(0, 5), 0);
  assert.equal(runningAt(1, 5), 5);
  assert.equal(readTokens(1, 5), 0);
});

test("chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let n = MIN_N; n <= MAX_N; n++) {
      const chips = extendSubagentsChips(s, n);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(extendSubagentsChips(s, undefined).length >= 2);
  }
  assert.equal(extendSubagentsChips(1, 3)[0]?.value, "3 / 20");
  assert.equal(extendSubagentsChips(1, 22)[0]?.value, "20 / 20");
  assert.equal(extendSubagentsChips(3, 3)[1]?.value, "3500");
});

test("the last step shows the failures in a chip", () => {
  const last = DEF.steps.length - 1;
  const chips = extendSubagentsChips(last, 22);
  assert.equal(chips[chips.length - 1]?.value, "2");
  assert.equal(extendSubagentsChips(last, 20)[extendSubagentsChips(last, 20).length - 1]?.value, "0");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "extend-subagents");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.title.bn));
});
