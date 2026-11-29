import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-chatbot-ui-wait.ts";
import { chatbotUiWaitChips } from "../lib/visuals/chatbot-ui-wait-chips.ts";
import {
  DEFAULT_S, LONG_LINES, MAX_S, MIN_S, NORMAL_LINES, SLEEP_S, WAIT_TIMEOUT_S, clampSeconds, elapsedAt, linesAt,
  messagesAfterDoubleEnter, progressAt, sendLocked, sleepPasses, sleepSeesFraction, waitPasses, waitTimeS, wastedS,
} from "../lib/visuals/chatbot-ui-wait.ts";

test("the page's numbers: 5 s sleep, 30 s timeout of the helper", () => {
  assert.equal(SLEEP_S, 5);
  assert.equal(WAIT_TIMEOUT_S, 30);
});

test("the aha: a fast answer wastes time, a slow one fails the sleep but not the wait", () => {
  assert.equal(wastedS(2), 3);
  assert.equal(sleepPasses(2), true);
  assert.equal(sleepPasses(10), false);
  assert.equal(wastedS(10), 0);
  assert.equal(sleepSeesFraction(10), 0.5);
  for (let s = MIN_S; s <= MAX_S; s++) {
    assert.equal(waitPasses(s), true);
    assert.equal(waitTimeS(s), s);
  }
});

test("a double Enter gives one message with the guard, two without", () => {
  assert.equal(messagesAfterDoubleEnter(true), 1);
  assert.equal(messagesAfterDoubleEnter(false), 2);
});

test("clampSeconds keeps the slider in range and falls back to the default", () => {
  assert.equal(clampSeconds(0), MIN_S);
  assert.equal(clampSeconds(99), MAX_S);
  assert.equal(clampSeconds(undefined), DEFAULT_S);
  assert.equal(clampSeconds(4.4), 4);
});

test("progress, lock and lines follow the steps", () => {
  assert.equal(progressAt(0, 8), 0);
  assert.equal(progressAt(2, 8), 0.5);
  assert.equal(progressAt(3, 10), 0.5);
  assert.equal(progressAt(3, 2), 1);
  assert.equal(progressAt(4, 8), 1);
  assert.equal(elapsedAt(3, 8), SLEEP_S);
  assert.equal(sendLocked(0, 8), false);
  assert.equal(sendLocked(2, 8), true);
  assert.equal(sendLocked(4, 8), false);
  assert.equal(linesAt(0, 8), 0);
  assert.equal(linesAt(4, 8), NORMAL_LINES);
  assert.equal(linesAt(6, 8), LONG_LINES);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "chatbot-ui-wait");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok(/[\u0980-\u09FF]/.test(s.body.bn) && /[\u0980-\u09FF]/.test(s.title.bn));
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const n = (DEF.learn ?? [])?.length ?? 0;
  assert.ok(n >= 3 && n <= 5);
});

test("chips exist for every step and every slider value", () => {
  for (let step = 0; step < DEF.steps.length; step++) {
    for (let s = MIN_S; s <= MAX_S; s++) {
      const chips = chatbotUiWaitChips(step, s);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  const fast = chatbotUiWaitChips(4, 2);
  const slow = chatbotUiWaitChips(4, 10);
  assert.equal(fast[0]?.value, "2 s");
  assert.equal(fast[1]?.value, "✓");
  assert.equal(fast[3]?.value, "3 s");
  assert.equal(slow[1]?.value, "✗");
  assert.equal(slow[2]?.value, "✓ 10 s");
  assert.equal(slow[3]?.value, "0 s");
  assert.equal(chatbotUiWaitChips(0, undefined)[0]?.value, `${DEFAULT_S} s`);
  assert.equal(chatbotUiWaitChips(5, 3)[3]?.value, "1");
});
