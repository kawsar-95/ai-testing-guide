import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-network-scan-hardening.ts";
import { networkScanHardeningChips } from "../lib/visuals/network-scan-hardening-chips.ts";
import { ALLOWED_PORTS, LISTENING, SCAN_DEFAULT_PORTS, firewallOn, formatCount, openCount, passwordLogins, portState } from "../lib/visuals/network-scan-hardening.ts";

test("the page's default: Nmap scans 1,000 ports", () => {
  assert.equal(SCAN_DEFAULT_PORTS, 1000);
  assert.equal(formatCount(1000), "1,000");
  assert.equal(formatCount(80), "80");
});

test("the aha: 4 open ports before the firewall, 2 after the rescan", () => {
  assert.equal(LISTENING.length, 4);
  assert.deepEqual(ALLOWED_PORTS, [22, 80]);
  assert.equal(openCount(5, true), 4);
  assert.equal(openCount(7, true), 2);
  assert.ok((openCount(7, true) ?? 0) < (openCount(5, true) ?? 0));
});

test("with ufw off the rescan still shows every listening port", () => {
  assert.equal(openCount(7, false), 4);
  assert.equal(firewallOn(7, false), false);
  assert.equal(firewallOn(6, true), true);
  assert.equal(firewallOn(5, true), false);
});

test("port states: unknown before the scan, then open or blocked", () => {
  assert.equal(portState(22, 1, true), "unknown");
  assert.equal(portState(3306, 3, true), "open");
  assert.equal(portState(3306, 6, true), "blocked");
  assert.equal(portState(22, 7, true), "open");
  assert.equal(openCount(0, true), null);
});

test("password logins are yes by default and no after the key step", () => {
  assert.equal(passwordLogins(0), "yes");
  assert.equal(passwordLogins(4), "yes");
  assert.equal(passwordLogins(5), "no");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "network-scan-hardening");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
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

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = networkScanHardeningChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the ufw switch and the step", () => {
  assert.equal(networkScanHardeningChips(0, undefined)[0]?.value, "?");
  assert.equal(networkScanHardeningChips(7, true)[0]?.value, "2");
  assert.equal(networkScanHardeningChips(7, undefined)[0]?.value, "2");
  assert.equal(networkScanHardeningChips(7, false)[0]?.value, "4");
  assert.equal(networkScanHardeningChips(2, true)[1]?.value, "1,000");
  assert.equal(networkScanHardeningChips(7, true)[2]?.value, "no");
});
