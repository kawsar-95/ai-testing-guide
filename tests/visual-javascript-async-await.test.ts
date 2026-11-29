import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-javascript-async-await.ts";
import { javascriptAsyncAwaitChips } from "../lib/visuals/javascript-async-await-chips.ts";
import { BLOCKS_TOTAL, blockRan, blocksRun, callerValue, parseLive, promiseState, status } from "../lib/visuals/javascript-async-await.ts";

test("the promise is pending, then fulfilled or rejected", () => {
  assert.equal(promiseState(0, true), "none");
  for (const s of [1, 2, 3]) assert.equal(promiseState(s, true), "pending");
  assert.equal(promiseState(4, true), "fulfilled");
  assert.equal(promiseState(4, false), "rejected");
});

test("the aha: without await the test holds a Promise, with await it holds sdet", () => {
  assert.equal(callerValue(6, { ok: true, awaited: true }), "sdet");
  assert.equal(callerValue(6, { ok: true, awaited: false }), "Promise");
  assert.equal(callerValue(6, { ok: false, awaited: false }), "Promise");
  assert.equal(callerValue(2, { ok: true, awaited: false }), "Promise");
  assert.equal(callerValue(2, { ok: true, awaited: true }), null);
  assert.equal(callerValue(6, { ok: false, awaited: true }), "error");
});

test("try runs first, catch only on a throw, finally always", () => {
  assert.ok(blockRan("try", 1, true));
  assert.ok(!blockRan("catch", 6, true));
  assert.ok(blockRan("catch", 4, false));
  assert.ok(!blockRan("finally", 4, true));
  assert.ok(blockRan("finally", 5, true));
  assert.equal(blocksRun(6, true), 2);
  assert.equal(blocksRun(6, false), BLOCKS_TOTAL);
});

test("example status codes", () => {
  assert.equal(status(true), 200);
  assert.equal(status(false), 500);
});

test("parseLive falls back to the defaults", () => {
  assert.deepEqual(parseLive(undefined), { ok: true, awaited: true });
  assert.deepEqual(parseLive({ ok: false }), { ok: false, awaited: true });
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "javascript-async-await");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, { ok: true, awaited: true }, { ok: false, awaited: true }, { ok: true, awaited: false }, { ok: false, awaited: false }]) {
      const chips = javascriptAsyncAwaitChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips show the aha", () => {
  assert.equal(javascriptAsyncAwaitChips(6, { ok: true, awaited: true })[1]?.value, "sdet");
  assert.equal(javascriptAsyncAwaitChips(6, { ok: true, awaited: false })[1]?.value, "Promise");
  assert.equal(javascriptAsyncAwaitChips(2, undefined)[0]?.value, "pending");
  assert.equal(javascriptAsyncAwaitChips(6, { ok: false, awaited: true })[0]?.value, "rejected");
  assert.equal(javascriptAsyncAwaitChips(6, { ok: false, awaited: true })[2]?.value, "3 / 3");
});
