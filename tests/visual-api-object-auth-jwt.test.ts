import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-api-object-auth-jwt.ts";
import { apiObjectAuthJwtChips } from "../lib/visuals/api-object-auth-jwt-chips.ts";
import { ORDER_A, ORDER_B, checkOn, decide, leakingSteps, outcomeAt, stepRequest, tokenValid } from "../lib/visuals/api-object-auth-jwt.ts";

test("the aha: the same swap leaks with the check off and gets 403 with it on", () => {
  const swap = stepRequest(3);
  assert.ok(swap);
  assert.equal(swap.order, ORDER_B);
  const off = decide(swap, false);
  assert.equal(off.status, 200);
  assert.equal(off.leaked, true);
  const on = decide(swap, true);
  assert.equal(on.status, 403);
  assert.equal(on.read, null);
});

test("own order is allowed with the check on or off", () => {
  const own = stepRequest(1);
  assert.ok(own);
  assert.equal(own.order, ORDER_A);
  for (const check of [false, true]) {
    const o = decide(own, check);
    assert.equal(o.status, 200);
    assert.equal(o.leaked, false);
  }
});

test("random IDs still leak with the check off, and are refused with it on", () => {
  const r = stepRequest(6);
  assert.ok(r);
  assert.equal(r.byUuid, true);
  assert.equal(decide(r, false).leaked, true);
  assert.equal(decide(r, true).status, 403);
  assert.deepEqual(leakingSteps(false), [3, 5, 6]);
  assert.deepEqual(leakingSteps(true), []);
});

test("a token is valid only with exp in the future and an allowed alg", () => {
  assert.equal(tokenValid("valid"), true);
  assert.equal(tokenValid("expired"), false);
  assert.equal(tokenValid("alg-none"), false);
  const bad = stepRequest(7);
  assert.ok(bad);
  for (const check of [false, true]) {
    const o = decide(bad, check);
    assert.equal(o.status, 401);
    assert.equal(o.read, null);
    assert.equal(o.run, 2);
  }
});

test("the check is on from step 4 unless the reader sets the switch", () => {
  assert.equal(checkOn(3), false);
  assert.equal(checkOn(4), true);
  assert.equal(checkOn(0, true), true);
  assert.equal(checkOn(7, false), false);
  assert.equal(outcomeAt(2, false), null);
  assert.equal(outcomeAt(4, true), null);
});

test("the chips exist on every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = apiObjectAuthJwtChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(apiObjectAuthJwtChips(3, undefined)[0]?.value, "200");
  assert.equal(apiObjectAuthJwtChips(3, undefined)[2]?.value, "1");
  assert.equal(apiObjectAuthJwtChips(3, true)[0]?.value, "403");
  assert.equal(apiObjectAuthJwtChips(3, true)[1]?.value, "2 / 3");
  assert.equal(apiObjectAuthJwtChips(5, undefined)[0]?.value, "403");
  assert.equal(apiObjectAuthJwtChips(5, false)[2]?.value, "1");
  assert.equal(apiObjectAuthJwtChips(7, undefined)[1]?.value, "1 / 2");
  assert.equal(apiObjectAuthJwtChips(0, undefined)[0]?.value, "—");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "api-object-auth-jwt");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn items point to real steps and every bn has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, bangla);
  }
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
  assert.match(DEF.recap.bn, bangla);
});
