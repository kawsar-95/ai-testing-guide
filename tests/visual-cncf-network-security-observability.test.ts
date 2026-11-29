import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cncf-network-security-observability.ts";
import { cncfNetworkSecurityObservabilityChips } from "../lib/visuals/cncf-network-security-observability-chips.ts";
import {
  LEGACY_CALLS,
  MESH_CALLS,
  POLICY_ORDER,
  certificates,
  encryptedShare,
  legacyCalls,
  meshCalls,
  modeFor,
  plaintextAccepted,
  refusedCalls,
} from "../lib/visuals/cncf-network-security-observability.ts";

test("the page's policy order is CUSTOM, DENY, ALLOW", () => {
  assert.deepEqual(POLICY_ORDER, ["CUSTOM", "DENY", "ALLOW"]);
});

test("the aha: permissive accepts the legacy call, mTLS only refuses it", () => {
  assert.equal(plaintextAccepted(3, "permissive"), LEGACY_CALLS);
  assert.equal(refusedCalls(3, "permissive"), 0);
  assert.equal(plaintextAccepted(5, "mtls-only"), 0);
  assert.equal(refusedCalls(5, "mtls-only"), LEGACY_CALLS);
});

test("mesh calls stay encrypted in both modes", () => {
  assert.equal(meshCalls(2), MESH_CALLS);
  assert.deepEqual(encryptedShare(5), { encrypted: MESH_CALLS, sent: MESH_CALLS + LEGACY_CALLS });
  assert.deepEqual(encryptedShare(1), { encrypted: 0, sent: 0 });
});

test("certificates arrive at step 1; the legacy call is idle at the switch step", () => {
  assert.equal(certificates(0), 0);
  assert.equal(certificates(1), 2);
  assert.equal(legacyCalls(3), LEGACY_CALLS);
  assert.equal(legacyCalls(4), 0);
});

test("the mode defaults by step and follows the switch", () => {
  assert.equal(modeFor(3, undefined), "permissive");
  assert.equal(modeFor(5, undefined), "mtls-only");
  assert.equal(modeFor(5, "permissive"), "permissive");
  assert.equal(modeFor(0, "mtls-only"), "mtls-only");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "cncf-network-security-observability");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "permissive", "mtls-only"]) {
      const chips = cncfNetworkSecurityObservabilityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips show the mode change at step 5", () => {
  const perm = cncfNetworkSecurityObservabilityChips(5, "permissive");
  const only = cncfNetworkSecurityObservabilityChips(5, "mtls-only");
  assert.equal(perm[0]?.value, "3 / 4");
  assert.equal(perm[1]?.value, "1 / 1");
  assert.equal(perm[2]?.value, "0");
  assert.equal(only[1]?.value, "0 / 1");
  assert.equal(only[2]?.value, "1");
  assert.equal(cncfNetworkSecurityObservabilityChips(6, undefined)[3]?.value, "CUSTOM > DENY > ALLOW");
});
