import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-architecture-monolith-microservices.ts";
import { architectureMonolithMicroservicesChips } from "../lib/visuals/architecture-monolith-microservices-chips.ts";
import {
  LEVEL_NAMES,
  MAX_LEVEL,
  clampLevel,
  crossesNetwork,
  defaultLevel,
  deployUnits,
  levelFor,
  movedOut,
  networkCalls,
  thingsToMonitor,
  undoSteps,
} from "../lib/visuals/architecture-monolith-microservices.ts";

test("services move out in the Strangler Fig order: notification, payment, then the rest", () => {
  assert.deepEqual(movedOut(0), []);
  assert.deepEqual(movedOut(1), []);
  assert.deepEqual(movedOut(2), ["notification"]);
  assert.deepEqual(movedOut(3), ["notification", "payment"]);
  assert.deepEqual(movedOut(4), ["notification", "payment", "user"]);
});

test("the aha: units and network calls rise at each split", () => {
  const units = [0, 1, 2, 3, 4].map(deployUnits);
  const calls = [0, 1, 2, 3, 4].map(networkCalls);
  assert.deepEqual(units, [1, 1, 2, 3, 4]);
  assert.deepEqual(calls, [0, 0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3, 4].map(thingsToMonitor), units);
});

test("the modular monolith is still one deploy unit", () => {
  assert.equal(deployUnits(1), deployUnits(0));
  assert.equal(networkCalls(1), 0);
});

test("payment out means one saga undo step; in the monolith there is none", () => {
  assert.equal(undoSteps(2), 0);
  assert.equal(undoSteps(3), 1);
  assert.equal(undoSteps(4), 1);
  assert.equal(undoSteps(0), 0);
});

test("a call crosses the network only when its module is in a service", () => {
  assert.equal(crossesNetwork("payment", 2), false);
  assert.equal(crossesNetwork("payment", 3), true);
  assert.equal(crossesNetwork("course", 4), false);
  assert.equal(crossesNetwork("user", 3), false);
  assert.equal(crossesNetwork("user", 4), true);
});

test("levels clamp, and the slider value wins over the step's default", () => {
  assert.equal(clampLevel(-3), 0);
  assert.equal(clampLevel(99), MAX_LEVEL);
  assert.equal(LEVEL_NAMES.length, MAX_LEVEL + 1);
  assert.equal(defaultLevel(0), 0);
  assert.equal(defaultLevel(1), 1);
  assert.equal(defaultLevel(3), 3);
  assert.equal(levelFor(0, undefined), 0);
  assert.equal(levelFor(0, 4), 4);
  assert.equal(levelFor(6, "x"), 3);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "architecture-monolith-microservices");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn items point at real steps", () => {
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

test("the chips follow the slider on every step and every level", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4]) {
      const chips = architectureMonolithMicroservicesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(architectureMonolithMicroservicesChips(0, undefined)[0]?.value, "1");
  assert.equal(architectureMonolithMicroservicesChips(0, 3)[0]?.value, "3");
  assert.equal(architectureMonolithMicroservicesChips(0, 3)[1]?.value, "2");
  assert.equal(architectureMonolithMicroservicesChips(0, 4)[2]?.value, "4");
  assert.equal(architectureMonolithMicroservicesChips(5, 3)[3]?.value, "1");
  assert.equal(architectureMonolithMicroservicesChips(5, 1)[3]?.value, "0");
  assert.equal(architectureMonolithMicroservicesChips(4, undefined).length, 3);
});
