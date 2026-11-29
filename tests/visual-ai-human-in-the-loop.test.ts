import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-human-in-the-loop.ts";
import { aiHumanInTheLoopChips } from "../lib/visuals/ai-human-in-the-loop-chips.ts";
import { amountAt, approved, AUTO_LIMIT, notesAt, notesOnTicket, reviewSample, routeAt, routeFor, SLIDER_MAX, SLIDER_MIN } from "../lib/visuals/ai-human-in-the-loop.ts";

test("the aha: the route flips at the 20 USD limit", () => {
  assert.equal(AUTO_LIMIT, 20);
  assert.equal(routeFor(20), "auto");
  assert.equal(routeFor(21), "interrupt");
  assert.equal(routeFor(0), "auto");
});

test("routes by step: none at 0, anger escalates, bug step is an interrupt", () => {
  assert.equal(routeAt(0, 50), null);
  assert.equal(routeAt(1, 10), "auto");
  assert.equal(routeAt(2, 40), "interrupt");
  assert.equal(routeAt(4, 5), "escalate");
  assert.equal(routeAt(6, 5), "interrupt");
  assert.equal(amountAt(6, 5), 21);
  assert.equal(amountAt(2, 5), 5);
});

test("approval resumes only after an interrupt", () => {
  assert.equal(approved(3, 40), true);
  assert.equal(approved(3, 10), false);
  assert.equal(approved(2, 40), false);
});

test("2 % of 200 closed chats is 4 reviewed", () => {
  assert.equal(reviewSample(), 4);
  assert.equal(reviewSample(1000), 20);
});

test("a write before the interrupt makes 2 notes, after it 1", () => {
  assert.equal(notesOnTicket(true), 2);
  assert.equal(notesOnTicket(false), 1);
  assert.equal(notesAt(3), 1);
  assert.equal(notesAt(6), 2);
  assert.equal(notesAt(1), null);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, SLIDER_MIN, 20, 21, SLIDER_MAX]) {
      const chips = aiHumanInTheLoopChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiHumanInTheLoopChips(1, 20)[1]?.value, "auto");
  assert.equal(aiHumanInTheLoopChips(1, 21)[1]?.value, "interrupt");
  assert.equal(aiHumanInTheLoopChips(2, 35)[0]?.value, "35 USD");
});

test("chips of the review and bug steps", () => {
  assert.equal(aiHumanInTheLoopChips(5, 10)[2]?.value, "4 / 200");
  assert.equal(aiHumanInTheLoopChips(6, 10).at(-1)?.value, "2");
  assert.equal(aiHumanInTheLoopChips(4, 10)[1]?.value, "escalate");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-human-in-the-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
  for (const s of DEF.steps) assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
});
