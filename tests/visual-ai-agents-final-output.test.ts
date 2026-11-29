import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-final-output.ts";
import { aiAgentsFinalOutputChips } from "../lib/visuals/ai-agents-final-output-chips.ts";
import {
  CHECKS,
  accepted,
  acceptedCount,
  checksPassed,
  focusRun,
  handedOff,
  lastAgentLogged,
  marks,
  reviewCount,
  runsSeen,
  subtypeOf,
} from "../lib/visuals/ai-agents-final-output.ts";

test("the gate has four checks", () => {
  assert.equal(CHECKS.length, 4);
});

test("the aha: 1 of 3 runs is accepted, 2 go to review", () => {
  assert.equal(accepted(1, true), true);
  assert.equal(accepted(2, true), false);
  assert.equal(accepted(3, true), false);
  assert.equal(acceptedCount(3, true), 1);
  assert.equal(reviewCount(3, true), 2);
});

test("a success subtype is still a failure when structured_output is missing", () => {
  assert.equal(marks(1, false).subtype, "ok");
  assert.equal(marks(1, false).structured, "fail");
  assert.equal(accepted(1, false), false);
  assert.equal(acceptedCount(4, false), 0);
  assert.equal(reviewCount(4, false), 3);
  assert.equal(checksPassed(1, false), 3);
});

test("runs 2 and 3 fail on the checks the page names", () => {
  assert.equal(marks(2, true).subtype, "fail");
  assert.equal(marks(3, true).stopReason, "fail");
  assert.equal(checksPassed(2, true), 0);
  assert.equal(checksPassed(3, true), 0);
});

test("progress by step: runs seen, focus run, handoff, log", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(runsSeen), [0, 1, 2, 3, 3, 3, 3]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(focusRun), [0, 1, 2, 3, 1, 1, 1]);
  assert.equal(subtypeOf(2), "error_max_turns");
  assert.equal(subtypeOf(3), null);
  assert.equal(handedOff(4), false);
  assert.equal(handedOff(5), true);
  assert.equal(lastAgentLogged(5), false);
  assert.equal(lastAgentLogged(6), true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-agents-final-output");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok(learn.length >= 3 && learn.length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
});

test("the chips exist for every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiAgentsFinalOutputChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the structured_output switch", () => {
  assert.equal(aiAgentsFinalOutputChips(3, true)[2]?.value, "1 / 3");
  assert.equal(aiAgentsFinalOutputChips(3, false)[2]?.value, "0 / 3");
  assert.equal(aiAgentsFinalOutputChips(4, true)[1]?.value, "4 / 4");
  assert.equal(aiAgentsFinalOutputChips(4, false)[1]?.value, "3 / 4");
  assert.equal(aiAgentsFinalOutputChips(1, true)[0]?.value, "success");
  assert.equal(aiAgentsFinalOutputChips(6, undefined).length, 4);
  assert.equal(aiAgentsFinalOutputChips(6, undefined)[3]?.value, "Security agent");
});
