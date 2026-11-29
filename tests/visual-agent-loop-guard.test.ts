import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agent-loop-guard.ts";
import { agentLoopGuardChips } from "../lib/visuals/agent-loop-guard-chips.ts";
import {
  DEFAULT_LIMIT,
  FREE_RUN_WINDOW,
  MAX_LIMIT,
  MIN_LIMIT,
  NO_LIMIT,
  costCents,
  dollars,
  limitFromLive,
  modelCallsFor,
  sceneFor,
  toolCallsFor,
} from "../lib/visuals/agent-loop-guard.ts";

test("the slider value maps to a limit, with 26 meaning none", () => {
  assert.equal(limitFromLive(undefined), DEFAULT_LIMIT);
  assert.equal(limitFromLive(10), 10);
  assert.equal(limitFromLive(1), MIN_LIMIT);
  assert.equal(limitFromLive(NO_LIMIT), null);
  assert.equal(limitFromLive(MAX_LIMIT), MAX_LIMIT);
});

test("each lap is one model call and one tool call", () => {
  assert.equal(modelCallsFor(1), 1);
  assert.equal(toolCallsFor(1), 0);
  assert.equal(modelCallsFor(4), 2);
  assert.equal(toolCallsFor(4), 2);
  assert.equal(costCents(5), 5);
  assert.equal(dollars(5), "$0.05");
});

test("the aha: the limit stops the run at its number of steps, no limit does not", () => {
  const stopped = sceneFor(4, 10);
  assert.equal(stopped.visits, 10);
  assert.equal(stopped.stopped, true);
  assert.equal(stopped.modelCalls, 5);
  assert.equal(stopped.costCents, 5);
  const free = sceneFor(6, 10);
  assert.equal(free.limit, null);
  assert.equal(free.stopped, false);
  assert.equal(free.open, true);
  assert.equal(free.visits, FREE_RUN_WINDOW);
  assert.ok(free.costCents > stopped.costCents);
});

test("a lower limit means fewer calls and a smaller cost at the stop step", () => {
  let last = 0;
  for (let l = MIN_LIMIT; l <= MAX_LIMIT; l++) {
    const s = sceneFor(4, l);
    assert.ok(s.costCents >= last);
    assert.equal(s.visits, l);
    last = s.costCents;
  }
  const none = sceneFor(4, null);
  assert.ok(none.costCents > last);
  assert.equal(none.stopped, false);
});

test("the early steps grow the counts and the recovery run ends in 3 steps", () => {
  let last = 0;
  for (let s = 0; s <= 3; s++) {
    const v = sceneFor(s, 10).visits;
    assert.ok(v >= last);
    last = v;
  }
  assert.equal(sceneFor(1, 10).toolResult, "empty");
  assert.equal(sceneFor(2, 10).routedBack, true);
  const rec = sceneFor(5, 3);
  assert.equal(rec.mode, "recover");
  assert.equal(rec.toolResult, "error");
  assert.equal(rec.visits, 3);
  assert.equal(rec.stopped, false);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let v = MIN_LIMIT; v <= NO_LIMIT; v++) {
      const chips = agentLoopGuardChips(s, v);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(agentLoopGuardChips(s, undefined).length >= 2);
  }
});

test("the chips follow the slider at the stop step", () => {
  const at10 = agentLoopGuardChips(4, 10);
  assert.equal(at10[0]?.value, "5");
  assert.equal(at10[1]?.value, "5");
  assert.equal(at10[2]?.value, "$0.05");
  assert.equal(at10[3]?.value, "10");
  const none = agentLoopGuardChips(4, NO_LIMIT);
  assert.equal(none[0]?.value, "50+");
  assert.equal(none[2]?.value, "$0.50+");
  assert.equal(none[3]?.value, "∞");
  assert.equal(agentLoopGuardChips(6, 5)[3]?.value, "∞");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "agent-loop-guard");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});
