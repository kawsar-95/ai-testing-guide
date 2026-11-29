import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-prompting-brief.ts";
import { promptingBriefChips } from "../lib/visuals/prompting-brief-chips.ts";
import { PARTS, RETURNED, EXAMPLE_COUNT, EXAMPLES_MIN, EXAMPLES_MAX, cardMode, edgeCases, partsOn, usableCases } from "../lib/visuals/prompting-brief.ts";

test("the brief has the page's six parts", () => {
  assert.deepEqual([...PARTS], ["role", "context", "task", "examples", "format", "limits"]);
});

test("parts grow with the steps: 0, 1, 2, 3, 4, 6, 6", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(partsOn), [0, 1, 2, 3, 4, 6, 6]);
});

test("the example count follows the page's advice of 3 to 5", () => {
  assert.ok(EXAMPLE_COUNT >= EXAMPLES_MIN && EXAMPLE_COUNT <= EXAMPLES_MAX);
});

test("the aha: usable cases grow with parts, and alike examples drop edge cases to 0", () => {
  assert.equal(usableCases(0, true), 2);
  assert.equal(usableCases(5, true), 11);
  assert.ok(usableCases(5, true) <= RETURNED);
  for (let s = 1; s <= 5; s++) assert.ok(usableCases(s, true) >= usableCases(s - 1, true));
  assert.equal(edgeCases(5, true), 3);
  assert.equal(edgeCases(6, false), 0);
  assert.ok(usableCases(6, false) < usableCases(6, true));
});

test("the result card changes from generic text to a table, or to a copied pattern", () => {
  assert.equal(cardMode(0, true), "generic");
  assert.equal(cardMode(5, true), "table");
  assert.equal(cardMode(6, false), "tablePattern");
  assert.equal(cardMode(4, false), "pattern");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "prompting-brief");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every learn item points at a real step", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist on every step, for every live value, and follow the choice", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = promptingBriefChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  assert.equal(promptingBriefChips(0, undefined)[0]?.value, "0 / 6");
  assert.equal(promptingBriefChips(5, true)[3]?.value, "3");
  assert.equal(promptingBriefChips(5, false)[3]?.value, "0");
  assert.equal(promptingBriefChips(6, undefined)[3]?.value, "0");
  assert.equal(promptingBriefChips(6, undefined)[2]?.value, "7 / 12");
  assert.equal(promptingBriefChips(6, true)[2]?.value, "11 / 12");
});
