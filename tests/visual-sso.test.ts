import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-sso.ts";
import { ssoChips } from "../lib/visuals/sso-chips.ts";
import { ageSeconds, audienceOf, accepted, checkStates, checksPassed, CHECK_COUNT, CHECKS, passwordsTyped, sceneFor, sessionsOpen, STALE_AGE_SECONDS, VALIDITY_SECONDS } from "../lib/visuals/sso.ts";

test("the page lists six checks and the audience is the fourth", () => {
  assert.deepEqual([...CHECKS], ["signature", "issuer", "time window", "audience", "nonce", "replay"]);
  assert.equal(CHECK_COUNT, 6);
});

test("the aha: one password in all, 6 of 6 checks at App B, 5 of 6 with the wrong audience", () => {
  assert.equal(passwordsTyped(0), 0);
  assert.equal(passwordsTyped(2), 1);
  assert.equal(passwordsTyped(6), 1);
  assert.equal(checksPassed(6, true), 6);
  assert.equal(checksPassed(7, false), 6);
  assert.equal(checksPassed(7, true), 5);
  assert.equal(checkStates(7, true)[3], "fail");
  assert.equal(accepted(7, true), false);
  assert.equal(accepted(7, false), true);
});

test("the checks are pending before step 4 and all pass at steps 4 to 6", () => {
  for (let s = 0; s < 4; s++) assert.ok(checkStates(s, true).every((c) => c === "pending"));
  for (let s = 4; s <= 6; s++) assert.equal(checksPassed(s, true), 6);
});

test("the audience of the assertion follows the steps", () => {
  assert.equal(audienceOf(2, true), null);
  assert.equal(audienceOf(3, true), "A");
  assert.equal(audienceOf(6, true), "B");
  assert.equal(audienceOf(7, true), "A");
  assert.equal(audienceOf(7, false), "B");
});

test("sessions: the IdP at step 3, App A at step 5, App B at step 6 or when accepted", () => {
  assert.equal(sessionsOpen(2, true), 0);
  assert.equal(sessionsOpen(3, true), 1);
  assert.equal(sessionsOpen(5, true), 2);
  assert.equal(sessionsOpen(6, true), 3);
  assert.equal(sessionsOpen(7, true), 2);
  assert.equal(sessionsOpen(7, false), 3);
});

test("the example numbers: age stays inside the window", () => {
  assert.equal(VALIDITY_SECONDS, 300);
  assert.equal(ageSeconds(2, true), null);
  assert.ok(STALE_AGE_SECONDS < VALIDITY_SECONDS);
  assert.equal(ageSeconds(7, true), STALE_AGE_SECONDS);
});

test("the scene has a link label wherever a link is active", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const wrong of [true, false]) {
      const sc = sceneFor(s, wrong);
      for (const k of ["A", "I", "B"] as const) assert.equal(sc[k].state === "idle", sc[k].kind === null);
    }
  }
});

test("the SSO def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "sso");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bn = /[\u0980-\u09FF]/;
  const all = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of all) assert.ok(bn.test(t.bn), t.en);
});

test("the chips follow the step and the audience switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = ssoChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(ssoChips(0, undefined)[0]?.value, "0");
  assert.equal(ssoChips(6, true)[0]?.value, "1");
  assert.equal(ssoChips(7, true)[1]?.value, "5 / 6");
  assert.equal(ssoChips(7, false)[1]?.value, "6 / 6");
  assert.equal(ssoChips(7, undefined)[1]?.value, "5 / 6");
  assert.equal(ssoChips(7, true)[2]?.value, "45 s / 300 s");
  assert.equal(ssoChips(7, true)[3]?.value, "2");
  assert.equal(ssoChips(7, false)[3]?.value, "3");
});
