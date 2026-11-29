import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ip-addresses.ts";
import { ipAddressesChips } from "../lib/visuals/ip-addresses-chips.ts";
import { DEFAULT_TTL, ROUTERS, TTL_MAX, TTL_MIN, dropRouter, loopPlace, reachesServer, sceneFor, ttlAfter } from "../lib/visuals/ip-addresses.ts";

test("the page's example: start 64 gives 63, 62, 61 after three routers", () => {
  assert.equal(ROUTERS, 3);
  assert.equal(DEFAULT_TTL, 64);
  assert.deepEqual([1, 2, 3].map((n) => ttlAfter(64, n)), [63, 62, 61]);
});

test("the aha: a packet reaches the server only when the start TTL is above the router count", () => {
  assert.equal(reachesServer(4), true);
  assert.equal(reachesServer(3), false);
  assert.equal(dropRouter(2), 2);
  assert.equal(dropRouter(64), null);
});

test("the TTL never goes below zero", () => {
  assert.equal(ttlAfter(1, 3), 0);
});

test("the normal path steps lower the TTL one router at a time", () => {
  const ttls = [0, 1, 2, 3, 4].map((s) => sceneFor(s, 64).ttl);
  assert.deepEqual(ttls, [64, 63, 62, 61, 61]);
  assert.equal(sceneFor(4, 64).outcome, "delivered");
});

test("a small TTL dies at a router in the middle", () => {
  const s = sceneFor(4, 2);
  assert.equal(s.outcome, "dropped");
  assert.equal(s.at, 2);
  assert.equal(s.ttl, 0);
  assert.equal(sceneFor(1, 2).outcome, "travelling");
});

test("a lost packet in a loop is dropped when the TTL reaches zero", () => {
  assert.deepEqual([3, 4, 5, 6].map(loopPlace), [3, 2, 3, 2]);
  const last = sceneFor(6, 64);
  assert.equal(last.mode, "loop");
  assert.equal(last.ttl, 0);
  assert.equal(last.outcome, "dropped");
  assert.equal(last.forwards, 64);
  assert.equal(sceneFor(5, 64).outcome, "travelling");
});

test("the ip-addresses def has 5 to 8 steps, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "ip-addresses");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text of the def has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, TTL_MIN, 2, 3, 4, 10, DEFAULT_TTL, TTL_MAX]) {
      const chips = ipAddressesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  assert.equal(ipAddressesChips(0, undefined)[0]?.value, "64");
  assert.equal(ipAddressesChips(3, 64)[0]?.value, "61");
  assert.equal(ipAddressesChips(3, 64)[1]?.value, "3 / 3");
  assert.equal(ipAddressesChips(4, 64)[3]?.value, "✓");
  assert.equal(ipAddressesChips(4, 2)[0]?.value, "0");
  assert.equal(ipAddressesChips(4, 2)[3]?.value, "✗");
  assert.equal(ipAddressesChips(0, 10)[2]?.value, "10");
});
