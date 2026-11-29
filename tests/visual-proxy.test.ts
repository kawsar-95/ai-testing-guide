import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-proxy.ts";
import { proxyChips } from "../lib/visuals/proxy-chips.ts";
import { CLIENT_ADDRESS, EXAMPLE_REQUESTS, PROXY_ADDRESS, addressSeen, answeredBy, failedRequests, forwardedFor, hung, pageLoads, roundRobin, toMode } from "../lib/visuals/proxy.ts";

test("round robin splits 10 example requests 5 and 5", () => {
  assert.deepEqual(roundRobin(EXAMPLE_REQUESTS, 2), [5, 5]);
  assert.deepEqual(roundRobin(7, 2), [4, 3]);
});

test("the aha: with failover the student never sees the hang, without it half the requests fail", () => {
  assert.equal(failedRequests(6, "failover"), 0);
  assert.equal(failedRequests(6, "wait"), 5);
  assert.deepEqual(answeredBy(6, "failover"), [0, 10]);
  assert.deepEqual(answeredBy(6, "wait"), [0, 5]);
  assert.equal(pageLoads(6, "failover"), true);
  assert.equal(pageLoads(6, "wait"), false);
});

test("before the hang both servers answer and nothing fails", () => {
  for (let s = 0; s < 5; s++) {
    for (const mode of ["failover", "wait"] as const) {
      assert.deepEqual(answeredBy(s, mode), [5, 5]);
      assert.equal(failedRequests(s, mode), 0);
      assert.equal(hung(s), false);
    }
  }
  assert.equal(hung(5), true);
});

test("the server sees the proxy address until the header adds the client", () => {
  assert.equal(addressSeen(1), null);
  assert.equal(addressSeen(2), PROXY_ADDRESS);
  assert.equal(addressSeen(3), CLIENT_ADDRESS);
  assert.deepEqual(forwardedFor(2), []);
  assert.deepEqual(forwardedFor(3), [CLIENT_ADDRESS]);
});

test("toMode defaults to failover", () => {
  assert.equal(toMode(undefined), "failover");
  assert.equal(toMode("wait"), "wait");
  assert.equal(toMode(5), "failover");
});

test("the proxy def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "proxy");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are 40 words or fewer and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn) && c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(bangla.test(l.text.bn));
  assert.ok(bangla.test(DEF.recap.bn));
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist on every step and for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "failover", "wait"]) {
      const chips = proxyChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the control", () => {
  assert.equal(proxyChips(0, undefined)[0]?.value, "5 / 5");
  assert.equal(proxyChips(6, "failover")[0]?.value, "0 / 10");
  assert.equal(proxyChips(6, "failover")[1]?.value, "0 / 10");
  assert.equal(proxyChips(6, "wait")[0]?.value, "0 / 5");
  assert.equal(proxyChips(6, "wait")[1]?.value, "5 / 10");
  assert.equal(proxyChips(2, undefined)[2]?.value, PROXY_ADDRESS);
  assert.equal(proxyChips(3, undefined)[2]?.value, CLIENT_ADDRESS);
});
