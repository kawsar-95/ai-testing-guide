import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-architecture-cloud-architecture.ts";
import { architectureCloudArchitectureChips } from "../lib/visuals/architecture-cloud-architecture-chips.ts";
import {
  IDLE_SERVERS,
  LOAD_TEST_RPS,
  reachableHosts,
  secretsInRepo,
  serverCount,
  serversFor,
  testerReachesDb,
} from "../lib/visuals/architecture-cloud-architecture.ts";

test("the aha: the tester reaches the database only when it is in the public subnet", () => {
  for (let s = 0; s < 7; s++) assert.equal(testerReachesDb(s, false), false);
  assert.equal(testerReachesDb(2, true), false);
  assert.equal(testerReachesDb(3, true), true);
  assert.equal(testerReachesDb(6, true), true);
});

test("reachable hosts: 1 with the private layout, 2 with the database public", () => {
  assert.equal(reachableHosts(0, false), 0);
  assert.equal(reachableHosts(1, false), 1);
  assert.equal(reachableHosts(6, false), 1);
  assert.equal(reachableHosts(6, true), 2);
  assert.equal(reachableHosts(2, true), 1);
});

test("example auto scaling: 2 servers at idle, +1 for each 500 req/s above 1000", () => {
  assert.equal(IDLE_SERVERS, 2);
  assert.equal(serversFor(0), 2);
  assert.equal(serversFor(1000), 2);
  assert.equal(serversFor(1500), 3);
  assert.equal(serversFor(LOAD_TEST_RPS), 4);
});

test("server count follows the steps: none, idle, then scaled by the load test", () => {
  assert.equal(serverCount(1), 0);
  assert.equal(serverCount(2), 2);
  assert.equal(serverCount(4), 2);
  assert.equal(serverCount(5), 4);
  assert.equal(serverCount(6), 4);
});

test("no secrets in the repo once the secrets store is used", () => {
  assert.equal(secretsInRepo(4), 0);
  assert.equal(secretsInRepo(6), 0);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "architecture-cloud-architecture");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every learn point starts at a real step", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value of the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = architectureCloudArchitectureChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips jump when the database goes public and follow the scaling", () => {
  assert.equal(architectureCloudArchitectureChips(6, false)[0]?.value, "1");
  assert.equal(architectureCloudArchitectureChips(6, true)[0]?.value, "2");
  assert.equal(architectureCloudArchitectureChips(6, undefined)[0]?.value, "1");
  assert.equal(architectureCloudArchitectureChips(4, false)[1]?.value, "2");
  assert.equal(architectureCloudArchitectureChips(5, false)[1]?.value, "4");
  assert.equal(architectureCloudArchitectureChips(5, false)[2]?.value, "0");
});
