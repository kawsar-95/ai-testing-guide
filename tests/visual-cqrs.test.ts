import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cqrs.ts";
import { cqrsChips } from "../lib/visuals/cqrs-chips.ts";
import { AFTER, BEFORE, EVENT_COPIES, LAG_DEFAULT, LAG_MAX, LAG_MIN, LAG_STEP, READ_AT_MS, eventsApplied, isStale, lagFrom, modelsAt, readSees, readStoreValue, staleWindowMs, storesAt, writeStoreValue } from "../lib/visuals/cqrs.ts";

test("the aha: a read is stale exactly when it comes before the event delay ends", () => {
  assert.equal(isStale(1200), true);
  assert.equal(isStale(READ_AT_MS), false);
  assert.equal(isStale(0), false);
  assert.equal(readSees(1200), BEFORE);
  assert.equal(readSees(200), AFTER);
});

test("a bigger delay never shrinks the stale window", () => {
  let last = -1;
  for (let lag = LAG_MIN; lag <= LAG_MAX; lag += LAG_STEP) {
    assert.ok(staleWindowMs(lag) >= last);
    last = staleWindowMs(lag);
    if (isStale(lag)) assert.ok(lag > READ_AT_MS);
  }
});

test("models and stores: one, then two models, then two stores", () => {
  assert.deepEqual([0, 1, 2].map(modelsAt), [1, 2, 2]);
  assert.deepEqual([0, 1, 2].map(storesAt), [1, 1, 2]);
});

test("the command changes the write store at step 3, the event the read store at step 5", () => {
  assert.equal(writeStoreValue(2), BEFORE);
  assert.equal(writeStoreValue(3), AFTER);
  assert.equal(readStoreValue(4, 1200), BEFORE);
  assert.equal(readStoreValue(5, 1200), AFTER);
  assert.equal(readStoreValue(6, 1200), BEFORE);
  assert.equal(readStoreValue(6, 0), AFTER);
});

test("a duplicate event is received twice and applied once", () => {
  assert.equal(EVENT_COPIES, 2);
  assert.equal(eventsApplied(7), 1);
});

test("lagFrom keeps the slider value in range and defaults", () => {
  assert.equal(lagFrom(undefined), LAG_DEFAULT);
  assert.equal(lagFrom("x"), LAG_DEFAULT);
  assert.equal(lagFrom(5000), LAG_MAX);
  assert.equal(lagFrom(-5), LAG_MIN);
  assert.equal(lagFrom(450), 500);
});

test("the CQRS def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "cqrs");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, LAG_MIN, 400, LAG_DEFAULT, LAG_MAX]) {
      const chips = cqrsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(cqrsChips(0, undefined)[0]?.value, "1");
  const at6 = cqrsChips(6, 1200);
  assert.equal(at6.find((c) => c.value === "1200 ms")?.value, "1200 ms");
  assert.equal(at6[3]?.value, BEFORE);
  assert.equal(cqrsChips(6, 200)[3]?.value, AFTER);
  assert.equal(cqrsChips(7, 1200)[3]?.value, "1 / 2");
});
