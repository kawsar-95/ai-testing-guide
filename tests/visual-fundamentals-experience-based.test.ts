import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-experience-based.ts";
import { fundamentalsExperienceBasedChips } from "../lib/visuals/fundamentals-experience-based-chips.ts";
import { BOX_DEFAULT, BOX_MAX, BOX_MIN, BOX_STEP, CYCLE_MIN, clampBox, cyclesDone, cyclesTotal, minutesLeft, notesTaken } from "../lib/visuals/fundamentals-experience-based.ts";

const BOXES: number[] = [];
for (let b = BOX_MIN; b <= BOX_MAX; b += BOX_STEP) BOXES.push(b);

test("the default time box is the page's 60 minutes and fits 6 example cycles", () => {
  assert.equal(BOX_DEFAULT, 60);
  assert.equal(CYCLE_MIN, 10);
  assert.equal(cyclesTotal(60), 6);
  assert.equal(cyclesTotal(30), 3);
  assert.equal(cyclesTotal(120), 12);
});

test("the aha: a longer time box fits more cycles", () => {
  for (let i = 1; i < BOXES.length; i++) assert.ok(cyclesTotal(BOXES[i]!) > cyclesTotal(BOXES[i - 1]!));
});

test("clampBox keeps any value in range and on the step", () => {
  assert.equal(clampBox(undefined), 60);
  assert.equal(clampBox(5), 30);
  assert.equal(clampBox(999), 120);
  assert.equal(clampBox(64), 60);
  assert.equal(clampBox("x"), 60);
});

test("cycles done never go down while the steps advance, and end at the total", () => {
  for (const box of BOXES) {
    let last = 0;
    for (let s = 0; s < DEF.steps.length; s++) {
      const d = cyclesDone(s, box);
      assert.ok(d >= last);
      assert.ok(d <= cyclesTotal(box));
      last = d;
    }
    assert.equal(cyclesDone(5, box), cyclesTotal(box));
    assert.equal(minutesLeft(5, box), 0);
    assert.equal(cyclesDone(0, box), 0);
  }
});

test("notes start at step 3, one for each finished cycle", () => {
  assert.equal(notesTaken(2, 60), 0);
  assert.equal(notesTaken(3, 60), 2);
  assert.equal(notesTaken(6, 60), 6);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-experience-based");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(/[\u0980-\u09FF]/.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...BOXES]) {
      const chips = fundamentalsExperienceBasedChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(fundamentalsExperienceBasedChips(0, undefined)[0]?.value, "60 / 60 min");
  assert.equal(fundamentalsExperienceBasedChips(0, 30)[0]?.value, "30 / 30 min");
  assert.equal(fundamentalsExperienceBasedChips(0, 120)[1]?.value, "0 / 12");
  assert.equal(fundamentalsExperienceBasedChips(5, 90)[0]?.value, "0 / 90 min");
  assert.equal(fundamentalsExperienceBasedChips(5, 90)[1]?.value, "9 / 9");
  assert.equal(fundamentalsExperienceBasedChips(6, 60)[2]?.value, "6");
});
