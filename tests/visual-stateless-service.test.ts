import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-stateless-service.ts";
import { statelessServiceChips } from "../lib/visuals/stateless-service-chips.ts";
import { answering, asMode, canAnswer, holder, JWT_EXP_MIN, loggedInPct, MODES, outcome, serversUp } from "../lib/visuals/stateless-service.ts";

test("only Server 1 can answer when the session is in its memory", () => {
  assert.equal(canAnswer("memory", 1), true);
  assert.equal(canAnswer("memory", 2), false);
  for (const m of ["redis", "jwt"] as const) {
    assert.equal(canAnswer(m, 1), true);
    assert.equal(canAnswer(m, 2), true);
  }
  assert.deepEqual(MODES.map(holder), ["server1", "redis", "token"]);
});

test("the aha: the same request is logged out under memory, logged in under Redis or JWT", () => {
  assert.equal(outcome("memory", 3), "logged-out");
  assert.equal(outcome("redis", 3), "accepted");
  assert.equal(outcome("jwt", 3), "accepted");
  assert.equal(outcome("memory", 0), null);
});

test("replacing Server 1 keeps Redis and JWT at 100 % and drops memory to 0 %", () => {
  assert.deepEqual(serversUp(3), [1, 2]);
  assert.deepEqual(serversUp(4), [2]);
  assert.equal(loggedInPct("memory", 3), 50);
  assert.equal(loggedInPct("memory", 4), 0);
  assert.equal(loggedInPct("redis", 4), 100);
  assert.equal(loggedInPct("jwt", 4), 100);
  assert.equal(answering("redis", 4), 1);
});

test("a bad cookie or token is rejected in every mode", () => {
  for (const m of MODES) assert.equal(outcome(m, 5), "rejected");
});

test("an unknown live value falls back to memory", () => {
  assert.equal(asMode(undefined), "memory");
  assert.equal(asMode(3), "memory");
  assert.equal(asMode("jwt"), "jwt");
});

test("the chips follow the mode on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "memory", "redis", "jwt"]) {
      const chips = statelessServiceChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(statelessServiceChips(0, undefined)[0]?.value, "1 / 2");
  assert.equal(statelessServiceChips(0, "memory")[1]?.value, "50 %");
  assert.equal(statelessServiceChips(0, "redis")[0]?.value, "2 / 2");
  assert.equal(statelessServiceChips(0, "redis")[1]?.value, "100 %");
  assert.equal(statelessServiceChips(4, "memory")[0]?.value, "0 / 1");
  assert.equal(statelessServiceChips(4, "redis")[0]?.value, "1 / 1");
});

test("the token life chip shows only for a JWT after the token is made", () => {
  assert.equal(JWT_EXP_MIN, 15);
  assert.equal(statelessServiceChips(0, "jwt").length, 2);
  assert.equal(statelessServiceChips(1, "jwt").length, 3);
  assert.equal(statelessServiceChips(1, "jwt")[2]?.value, "15 min");
  assert.equal(statelessServiceChips(1, "redis").length, 2);
});

test("the def has 5 to 8 steps with the right id and captions of at most 40 words", () => {
  assert.equal(DEF.id, "stateless-service");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...learn.map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
