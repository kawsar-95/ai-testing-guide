import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-event-driven-architecture.ts";
import { eventDrivenArchitectureChips } from "../lib/visuals/event-driven-architecture-chips.ts";
import { CONSUMERS, consumersDone, duplicateEffects, EVENTS_BEFORE_JOIN, missedByLate, modeOf, producerCalls, replayedByLate, STEP_COUNT } from "../lib/visuals/event-driven-architecture.ts";

const BN = /[\u0980-\u09FF]/;

test("the producer makes 3 calls without events and 1 with the router", () => {
  assert.equal(CONSUMERS.length, 3);
  assert.equal(producerCalls(0), 3);
  for (let s = 1; s < STEP_COUNT; s++) assert.equal(producerCalls(s), 1);
});

test("the aha: a late consumer misses all events in pub/sub and none in a stream", () => {
  assert.equal(missedByLate("pubsub"), EVENTS_BEFORE_JOIN);
  assert.equal(missedByLate("stream"), 0);
  assert.equal(replayedByLate("pubsub"), 0);
  assert.equal(replayedByLate("stream"), EVENTS_BEFORE_JOIN);
});

test("one consumer down at step 4 leaves the other two done", () => {
  assert.equal(consumersDone(3), 3);
  assert.equal(consumersDone(4), 2);
  assert.equal(consumersDone(1), 0);
});

test("duplicate effects only appear at the last step", () => {
  assert.equal(duplicateEffects(5), 0);
  assert.equal(duplicateEffects(6), 1);
});

test("modeOf defaults to pub/sub", () => {
  assert.equal(modeOf(undefined), "pubsub");
  assert.equal(modeOf("stream"), "stream");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "event-driven-architecture");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, STEP_COUNT);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BN.test(t.bn), t.en);
});

test("learn steps are inside the step range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "pubsub", "stream"]) {
      const chips = eventDrivenArchitectureChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BN.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(eventDrivenArchitectureChips(0, undefined)[0]?.value, "3");
  assert.equal(eventDrivenArchitectureChips(5, "pubsub")[2]?.value, "5");
  assert.equal(eventDrivenArchitectureChips(5, "stream")[2]?.value, "0");
  assert.equal(eventDrivenArchitectureChips(6, "stream").length, 4);
});
