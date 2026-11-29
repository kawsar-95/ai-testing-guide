import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-prospective-memory.ts";
import { prospectiveMemoryChips } from "../lib/visuals/prospective-memory-chips.ts";
import { DUE_MIN, RECURRING_DAYS, claudeBusy, clock, daysLeft, delayMin, fireClock, firesSoFar, parseLive, terminalClosed } from "../lib/visuals/prospective-memory.ts";

test("the due time is 16:00 and the clock formats minutes", () => {
  assert.equal(clock(DUE_MIN), "16:00");
  assert.equal(clock(DUE_MIN + 20), "16:20");
});

test("aha: busy only delays, one fire, delay equals busy minutes", () => {
  for (const busy of [0, 20, 60]) {
    const live = { busy, closed: false };
    assert.equal(firesSoFar(3, live), 1);
    assert.equal(delayMin(3, live), busy);
  }
  assert.equal(fireClock({ busy: 45, closed: false }), "16:45");
});

test("aha: a closed session never fires and has no delay", () => {
  const live = { busy: 20, closed: true };
  assert.equal(firesSoFar(3, live), 0);
  assert.equal(delayMin(3, live), null);
  assert.equal(firesSoFar(5, { busy: 20, closed: false }), 0);
  assert.ok(terminalClosed(4, { busy: 0, closed: false }));
});

test("claude is busy only at step 2 with busy minutes", () => {
  assert.ok(claudeBusy(2, { busy: 5, closed: false }));
  assert.ok(!claudeBusy(2, { busy: 0, closed: false }));
  assert.ok(!claudeBusy(3, { busy: 5, closed: false }));
});

test("parseLive clamps and defaults", () => {
  assert.deepEqual(parseLive(undefined), { busy: 20, closed: false });
  assert.deepEqual(parseLive({ busy: 99, closed: true }), { busy: 60, closed: true });
  assert.deepEqual(parseLive({ busy: -5 }), { busy: 0, closed: false });
});

test("recurring task: 30 days, 7 before v2.1.330", () => {
  assert.equal(RECURRING_DAYS, 30);
  assert.equal(daysLeft(10), 20);
  assert.equal(daysLeft(10, true), 0);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, { busy: 0, closed: false }, { busy: 60, closed: false }, { busy: 20, closed: true }]) {
      const chips = prospectiveMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the controls", () => {
  assert.equal(prospectiveMemoryChips(3, { busy: 35, closed: false })[0]?.value, "35 min");
  assert.equal(prospectiveMemoryChips(3, { busy: 35, closed: false })[1]?.value, "1 / 1");
  assert.equal(prospectiveMemoryChips(3, { busy: 35, closed: true })[1]?.value, "0 / 1");
  assert.equal(prospectiveMemoryChips(5, undefined)[1]?.value, "0 / 1");
  assert.equal(prospectiveMemoryChips(6, undefined)[2]?.value, "build = red");
});

test("the def has 5 to 8 steps, short captions, learn steps in range", () => {
  assert.equal(DEF.id, "prospective-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
