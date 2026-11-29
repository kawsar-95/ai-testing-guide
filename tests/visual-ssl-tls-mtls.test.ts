import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ssl-tls-mtls.ts";
import { sslTlsMtlsChips } from "../lib/visuals/ssl-tls-mtls-chips.ts";
import { VERSIONS, certsChecked, certsTotal, encrypted, flow, isAllowed, negotiated, offered, outcome, versionShown } from "../lib/visuals/ssl-tls-mtls.ts";

test("SSL 3.0, TLS 1.0 and TLS 1.1 are refused; TLS 1.2 and 1.3 are allowed", () => {
  assert.deepEqual(VERSIONS.filter((v) => !v.allowed).map((v) => v.id), ["SSL 3.0", "TLS 1.0", "TLS 1.1"]);
  assert.ok(isAllowed("TLS 1.2") && isAllowed("TLS 1.3"));
});

test("the server picks TLS 1.3; an old client that offers only TLS 1.1 gets nothing", () => {
  assert.equal(negotiated(0), "TLS 1.3");
  assert.deepEqual(offered(6), ["TLS 1.1"]);
  assert.equal(negotiated(6), null);
  assert.equal(versionShown(6), "TLS 1.1");
});

test("the aha: plain TLS checks 1 certificate, mTLS checks 2", () => {
  assert.equal(certsTotal(false), 1);
  assert.equal(certsTotal(true), 2);
  assert.equal(certsChecked(5, false), 1);
  assert.equal(certsChecked(5, true), 2);
  assert.equal(certsChecked(2, true), 1);
});

test("the CertificateRequest is only sent with mTLS", () => {
  assert.equal(flow(3, true).down, "certRequest");
  assert.equal(flow(3, true).up, "clientCert");
  assert.equal(flow(3, false).down, null);
  assert.equal(flow(3, false).serverNote, "noRequest");
});

test("a call with no client certificate fails with mTLS and connects with plain TLS", () => {
  assert.equal(outcome(7, true), "rejected");
  assert.equal(outcome(7, false), "connected");
  assert.equal(encrypted(7, true), false);
  assert.equal(encrypted(7, false), true);
});

test("the old version is rejected in both modes; the normal flow connects", () => {
  for (const mtls of [false, true]) {
    assert.equal(outcome(6, mtls), "rejected");
    assert.equal(certsChecked(6, mtls), 0);
    assert.equal(outcome(5, mtls), "connected");
    assert.equal(outcome(3, mtls), "pending");
  }
});

test("the TLS def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ssl-tls-mtls");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("every learn step is in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the mTLS switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = sslTlsMtlsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(sslTlsMtlsChips(5, false)[1]?.value, "1 / 1");
  assert.equal(sslTlsMtlsChips(5, true)[1]?.value, "2 / 2");
  assert.equal(sslTlsMtlsChips(0, undefined)[0]?.value, "TLS 1.3");
  assert.equal(sslTlsMtlsChips(6, true)[0]?.value, "TLS 1.1");
  assert.equal(sslTlsMtlsChips(7, true)[3]?.value, "✗");
  assert.equal(sslTlsMtlsChips(7, false)[3]?.value, "✓");
});
