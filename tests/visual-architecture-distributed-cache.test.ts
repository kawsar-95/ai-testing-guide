import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-architecture-distributed-cache.ts";
import { architectureDistributedCacheChips as chipsFor } from "../lib/visuals/architecture-distributed-cache-chips.ts";
import { activeServers, modeAt, redisDown, redisTraffic, serversWithOtp, SERVERS, ttlLeft, TTL_SECONDS, verifyOk, verifyPassed, verifyTargets } from "../lib/visuals/architecture-distributed-cache.ts";

test("the aha: verify passes on 1 of 3 servers with local caches, 3 of 3 with shared Redis", () => {
  assert.equal(SERVERS, 3);
  assert.equal(verifyPassed(3, "local"), 1);
  assert.equal(verifyPassed(3, "shared"), 3);
  assert.equal(serversWithOtp(1, "local"), 1);
  assert.equal(serversWithOtp(1, "shared"), 3);
});

test("verify on server 2: miss with a local cache, hit with shared Redis", () => {
  assert.deepEqual(verifyTargets(2), [2]);
  assert.equal(verifyOk(2, "local", 2), false);
  assert.equal(verifyOk(2, "shared", 2), true);
  assert.equal(verifyOk(3, "local", 1), true);
});

test("the TTL is the page's 120 seconds and the key is gone after it", () => {
  assert.equal(TTL_SECONDS, 120);
  assert.equal(ttlLeft(0), null);
  assert.equal(ttlLeft(3), 120);
  assert.equal(ttlLeft(4), 0);
  for (const mode of ["local", "shared"] as const) {
    assert.equal(serversWithOtp(4, mode), 0);
    assert.equal(verifyPassed(4, mode), 0);
  }
});

test("the Redis-down step always uses shared Redis and no server reaches it", () => {
  assert.equal(modeAt(5, "local"), "shared");
  assert.equal(modeAt(2, "local"), "local");
  assert.equal(modeAt(2, "shared"), "shared");
  assert.equal(redisDown(5), true);
  assert.equal(redisDown(4), false);
  assert.deepEqual(redisTraffic(5, "shared"), []);
  assert.deepEqual(redisTraffic(2, "local"), []);
  assert.deepEqual(redisTraffic(2, "shared"), [2]);
  assert.deepEqual(activeServers(3), [1, 2, 3]);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "architecture-distributed-cache");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every def text has real Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const t of texts) assert.match(t.bn, bangla);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "local", "shared"]) {
      const chips = chipsFor(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the switch at the verify-all step", () => {
  assert.equal(chipsFor(3, undefined)[0]?.value, "1 / 3");
  assert.equal(chipsFor(3, "local")[0]?.value, "1 / 3");
  assert.equal(chipsFor(3, "shared")[0]?.value, "3 / 3");
  assert.equal(chipsFor(3, "local")[1]?.value, "1 / 3");
  assert.equal(chipsFor(3, "shared")[1]?.value, "3 / 3");
  assert.equal(chipsFor(3, "shared")[2]?.value, "120 s");
  assert.equal(chipsFor(4, "shared")[2]?.value, "0 s");
  assert.equal(chipsFor(5, "local")[0]?.value, "0 / 3");
});
