import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-aws-identity-security.ts";
import { awsIdentitySecurityChips } from "../lib/visuals/aws-identity-security-chips.ts";
import { BUCKETS, EXTRA_DENY_STEP, MATCHES, decide, parseBucket, sceneFor } from "../lib/visuals/aws-identity-security.ts";

test("the order: Deny first, then Allow, else implicit deny", () => {
  assert.equal(decide(1, 0), "explicit-deny");
  assert.equal(decide(0, 2), "allow");
  assert.equal(decide(0, 0), "implicit-deny");
});

test("the aha: one explicit Deny beats any number of Allows", () => {
  assert.equal(decide(1, 2), "explicit-deny");
  assert.equal(decide(1, 99), "explicit-deny");
});

test("the page's example: own bucket Allow, logs bucket Deny, another bucket implicit deny", () => {
  assert.equal(sceneFor(3, "own").result, "allow");
  assert.equal(sceneFor(3, "logs").result, "explicit-deny");
  assert.equal(sceneFor(3, "other").result, "implicit-deny");
  assert.equal(MATCHES.own.allow, 2);
  assert.equal(MATCHES.logs.denyName, "DenyS3Logs");
});

test("adding DenyCarlos flips the own bucket to Deny and the Allows are ignored", () => {
  assert.equal(sceneFor(EXTRA_DENY_STEP - 1, "own").result, "allow");
  const s = sceneFor(EXTRA_DENY_STEP, "own");
  assert.equal(s.result, "explicit-deny");
  assert.equal(s.denyName, "DenyCarlos");
  assert.equal(s.allowMatches, 2);
  assert.ok(s.allowIgnored);
  assert.equal(sceneFor(EXTRA_DENY_STEP, "other").result, "implicit-deny");
});

test("everything starts as denied until the decision step", () => {
  for (const b of BUCKETS) {
    assert.equal(sceneFor(0, b).shown, "implicit-deny");
    assert.equal(sceneFor(2, b).shown, "implicit-deny");
  }
  assert.equal(sceneFor(3, "own").shown, "allow");
});

test("the Allow check is never counted before step 2", () => {
  assert.equal(sceneFor(1, "own").allowMatches, 0);
  assert.equal(sceneFor(2, "own").allowMatches, 2);
});

test("parseBucket falls back to the own bucket", () => {
  assert.equal(parseBucket(undefined), "own");
  assert.equal(parseBucket("logs"), "logs");
  assert.equal(parseBucket(5), "own");
});

test("chips exist for every step and every live value, and follow the bucket", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "own", "logs", "other"]) {
      const chips = awsIdentitySecurityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(awsIdentitySecurityChips(3, "own")[2]?.value, "Allow");
  assert.equal(awsIdentitySecurityChips(3, "logs")[2]?.value, "Deny");
  assert.equal(awsIdentitySecurityChips(3, "logs")[0]?.value, "1");
  assert.equal(awsIdentitySecurityChips(3, "other")[2]?.value, "Deny (implicit)");
  assert.equal(awsIdentitySecurityChips(4, "own")[2]?.value, "Deny");
  assert.equal(awsIdentitySecurityChips(0, undefined)[2]?.value, "Deny (implicit)");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "aws-identity-security");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
