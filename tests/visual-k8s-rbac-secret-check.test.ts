import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k8s-rbac-secret-check.ts";
import { k8sRbacSecretCheckChips } from "../lib/visuals/k8s-rbac-secret-check-chips.ts";
import { ENC_PREFIX, QUESTIONS, SECRET_BASE64, SECRET_PLAIN, allowed, exitCode, matchingRules, printed, question } from "../lib/visuals/k8s-rbac-secret-check.ts";

test("the four can-i questions print yes, no, no, no like the page", () => {
  assert.deepEqual(QUESTIONS.map(printed), ["yes", "no", "no", "no"]);
  assert.deepEqual(QUESTIONS.map(exitCode), [0, 1, 1, 1]);
});

test("the aha: only one rule matches; the rest match 0 and there is no deny rule", () => {
  assert.deepEqual(QUESTIONS.map(matchingRules), [1, 0, 0, 0]);
  for (const q of QUESTIONS) assert.equal(allowed(q), matchingRules(q) > 0);
});

test("a question index out of range is clamped", () => {
  assert.equal(question(-3), QUESTIONS[0]);
  assert.equal(question(99), QUESTIONS[3]);
  assert.equal(question(Number.NaN), QUESTIONS[0]);
});

test("the Secret decodes to the page's plain value and has no encryption prefix", () => {
  assert.equal(atob(SECRET_BASE64), SECRET_PLAIN);
  assert.equal(ENC_PREFIX, "k8s:enc:aescbc:v1:");
});

test("the chips follow the question on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = k8sRbacSecretCheckChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k8sRbacSecretCheckChips(0, undefined)[0]?.value, "1");
  assert.equal(k8sRbacSecretCheckChips(0, 0)[1]?.value, "yes");
  assert.equal(k8sRbacSecretCheckChips(0, 2)[0]?.value, "0");
  assert.equal(k8sRbacSecretCheckChips(0, 2)[1]?.value, "no");
  assert.equal(k8sRbacSecretCheckChips(0, 3)[1]?.value, "no");
});

test("the Secret chips appear from step 5 and end with encryption off", () => {
  assert.equal(k8sRbacSecretCheckChips(4, 0).length, 2);
  assert.equal(k8sRbacSecretCheckChips(5, 0)[2]?.value, "base64");
  assert.equal(k8sRbacSecretCheckChips(6, 0)[2]?.value, "1");
  assert.equal(k8sRbacSecretCheckChips(7, 0)[2]?.value, "no");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k8s-rbac-secret-check");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every Bangla text has a Bangla letter", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
