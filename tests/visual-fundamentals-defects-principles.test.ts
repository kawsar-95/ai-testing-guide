import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-fundamentals-defects-principles.ts";
import { fundamentalsDefectsPrinciplesChips } from "../lib/visuals/fundamentals-defects-principles-chips.ts";
import { chainReached, DEFAULT_FOUND, fixCost, foundFor, laterHit, LAST_STAGE, STAGES } from "../lib/visuals/fundamentals-defects-principles.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("there are five stages: requirements, design, code, test, release", () => {
  assert.deepEqual(STAGES.map((s) => s.id), ["requirements", "design", "code", "test", "release"]);
  assert.equal(LAST_STAGE, 4);
});

test("the aha: the example cost doubles, x2 at design review and x16 after release", () => {
  assert.equal(fixCost(0), 1);
  assert.equal(fixCost(1), 2);
  assert.equal(fixCost(4), 16);
  for (let i = 1; i <= LAST_STAGE; i++) assert.ok(fixCost(i) > fixCost(i - 1));
});

test("an early removal stops later defects", () => {
  assert.equal(laterHit(0), 0);
  assert.equal(laterHit(4), 4);
});

test("the found stage follows the slider, starts at design, and is release on the failure step", () => {
  assert.equal(foundFor(2, undefined), DEFAULT_FOUND);
  assert.equal(foundFor(3, 3), 3);
  assert.equal(foundFor(3, 99), 4);
  assert.equal(foundFor(5, 0), 4);
});

test("the chain error, defect, failure grows with the steps", () => {
  assert.equal(chainReached(0), 1);
  assert.equal(chainReached(1), 2);
  assert.equal(chainReached(5), 3);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4]) {
      const chips = fundamentalsDefectsPrinciplesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(fundamentalsDefectsPrinciplesChips(3, 0)[1]?.value, "×1");
  assert.equal(fundamentalsDefectsPrinciplesChips(3, 4)[1]?.value, "×16");
  assert.equal(fundamentalsDefectsPrinciplesChips(3, 2)[0]?.value, "3 / 5");
  assert.equal(fundamentalsDefectsPrinciplesChips(3, 4)[2]?.value, "4");
  assert.equal(fundamentalsDefectsPrinciplesChips(5, 0)[1]?.value, "×16");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "fundamentals-defects-principles");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && BANGLA.test(t.bn), t.en);
});
