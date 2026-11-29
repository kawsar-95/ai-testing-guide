import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-foundations-prompting.ts";
import { foundationsPromptingChips } from "../lib/visuals/foundations-prompting-chips.ts";
import { ITEM_COUNT, checkStatus, doneClaimed, doneVerified, givenItems, guesses, reviewerShown, verdict } from "../lib/visuals/foundations-prompting.ts";

test("the checklist has the four main items of the page", () => {
  assert.equal(ITEM_COUNT, 4);
  assert.deepEqual(givenItems(0, true), []);
  assert.deepEqual(givenItems(2, true), ["context", "scope", "constraints"]);
  assert.equal(givenItems(3, true).length, 4);
});

test("guesses = checklist items - items given", () => {
  assert.equal(guesses(0, false), 4);
  assert.equal(guesses(2, false), 1);
  assert.equal(guesses(3, true), 0);
  assert.equal(guesses(3, false), 1);
});

test("the aha: Claude says done in both cases, but only the check verifies it", () => {
  for (const s of [1, 3, 4, 5, 6]) assert.equal(doneClaimed(s), true);
  assert.equal(doneVerified(4, false), false);
  assert.equal(verdict(4, false), "unchecked");
  assert.equal(doneVerified(4, true), true);
  assert.equal(verdict(4, true), "verified");
});

test("with the check on, the first run is red and the task is not done while red", () => {
  assert.equal(checkStatus(3, true), "red");
  assert.equal(verdict(3, true), "keep-going");
  assert.equal(doneVerified(3, true), false);
  assert.equal(checkStatus(3, false), "none");
});

test("the reviewer session appears only at the last step", () => {
  assert.equal(reviewerShown(5), false);
  assert.equal(reviewerShown(6), true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "foundations-prompting");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every learn item points at a real step", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips follow the check switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = foundationsPromptingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(foundationsPromptingChips(0, undefined)[0]?.value, "0 / 4");
  assert.equal(foundationsPromptingChips(2, false)[1]?.value, "1");
  assert.equal(foundationsPromptingChips(4, false)[0]?.value, "3 / 4");
  assert.equal(foundationsPromptingChips(4, true)[0]?.value, "4 / 4");
  assert.equal(foundationsPromptingChips(4, false)[2]?.value, "✗");
  assert.equal(foundationsPromptingChips(4, true)[2]?.value, "✓");
});
