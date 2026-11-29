import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-multi-turn-context-window.ts";
import { multiTurnContextWindowChips } from "../lib/visuals/multi-turn-context-window-chips.ts";
import { answerAt, firstTurnInWindow, keptTurns, MAX_TURNS, orderIdUsed, roles, tokensInWindow, turnsAt, WINDOW_LIMIT } from "../lib/visuals/multi-turn-context-window.ts";

test("the example window holds 12 turns of 80 tokens", () => {
  assert.equal(WINDOW_LIMIT, 1000);
  assert.equal(MAX_TURNS, 12);
  assert.equal(tokensInWindow(12), 960);
});

test("the request for turn t holds t user and t-1 assistant messages", () => {
  assert.deepEqual(roles(1), { user: 1, assistant: 0 });
  assert.deepEqual(roles(3), { user: 3, assistant: 2 });
});

test("the aha: turn 13 pushes turn 1 out of the window", () => {
  assert.equal(firstTurnInWindow(12), 1);
  assert.equal(firstTurnInWindow(13), 2);
  assert.equal(keptTurns(13), 12);
  assert.equal(tokensInWindow(13), 960);
});

test("without a scratchpad the order id is lost at step 3, silently", () => {
  assert.equal(answerAt(2, false), "1001");
  assert.equal(answerAt(3, false), "lost");
  assert.equal(orderIdUsed(3, true), "—");
});

test("the scratchpad keeps 1001 at step 4, and off it is lost", () => {
  assert.equal(orderIdUsed(4, true), "1001");
  assert.equal(orderIdUsed(4, false), "—");
});

test("a later correction wins, and a reset empties everything", () => {
  assert.equal(orderIdUsed(5, true), "1002");
  assert.equal(orderIdUsed(5, false), "1002");
  assert.equal(orderIdUsed(6, true), "—");
  assert.equal(turnsAt(6), 1);
  assert.equal(answerAt(6, true), "empty");
});

test("the chips exist for every step and both scratchpad values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = multiTurnContextWindowChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(multiTurnContextWindowChips(3, undefined)[0]?.value, "960 / 1000");
  assert.equal(multiTurnContextWindowChips(1, true)[2]?.value, "3 / 2");
  assert.equal(multiTurnContextWindowChips(4, true)[3]?.value, "1001");
  assert.equal(multiTurnContextWindowChips(4, false)[3]?.value, "—");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "multi-turn-context-window");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
});

test("the learn steps are in range and every Text has Bangla", () => {
  const learn = DEF.learn ?? [];
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
