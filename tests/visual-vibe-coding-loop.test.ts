import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vibe-coding-loop.ts";
import { vibeCodingLoopChips } from "../lib/visuals/vibe-coding-loop-chips.ts";
import { bugHiddenInPreview, bugsLeft, caughtByCheck, caughtByYou, commitsAt, HIDDEN_BUGS, roundsDone, totalRounds } from "../lib/visuals/vibe-coding-loop.ts";

test("the aha: with a check the test catches the bug and one round is enough", () => {
  assert.equal(HIDDEN_BUGS, 1);
  assert.equal(caughtByCheck(2, true), 1);
  assert.equal(caughtByYou(6, true), 0);
  assert.equal(totalRounds(true), 1);
});

test("with no check you catch the bug and a second round is needed", () => {
  assert.equal(caughtByCheck(6, false), 0);
  assert.equal(caughtByYou(4, false), 1);
  assert.equal(totalRounds(false), 2);
  assert.ok(totalRounds(false) > totalRounds(true));
});

test("with no check the bug hides in the preview before you try the flow", () => {
  assert.equal(bugHiddenInPreview(3, false), true);
  assert.equal(bugHiddenInPreview(3, true), false);
  assert.equal(bugHiddenInPreview(4, false), false);
});

test("rounds, commits and bugs only grow or settle with the step", () => {
  for (const check of [false, true]) {
    let rounds = 0;
    for (let s = 0; s <= 6; s++) {
      assert.ok(roundsDone(s, check) >= rounds);
      rounds = roundsDone(s, check);
    }
    assert.equal(bugsLeft(6, check), 0);
    assert.equal(bugsLeft(0, check), 1);
  }
  assert.equal(commitsAt(5), 0);
  assert.equal(commitsAt(6), 1);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "vibe-coding-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every value of the check switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = vibeCodingLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the check switch", () => {
  assert.equal(vibeCodingLoopChips(6, false)[0]?.value, "2");
  assert.equal(vibeCodingLoopChips(6, true)[0]?.value, "1");
  assert.equal(vibeCodingLoopChips(4, undefined)[2]?.value, "1");
  assert.equal(vibeCodingLoopChips(4, true)[2]?.value, "0");
  assert.equal(vibeCodingLoopChips(2, true)[1]?.value, "1");
  assert.equal(vibeCodingLoopChips(2, false)[1]?.value, "0");
  assert.equal(vibeCodingLoopChips(6, true)[3]?.value, "1");
});
