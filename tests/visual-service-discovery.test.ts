import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-service-discovery.ts";
import { serviceDiscoveryChips } from "../lib/visuals/service-discovery-chips.ts";
import {
  CALLS_PER_INSTANCE_PER_SECOND,
  INTERVAL_DEFAULT,
  INTERVAL_MAX,
  INTERVAL_MIN,
  POOL_SIZE,
  aliveCount,
  clampInterval,
  deadCalls,
  deadCallsSoFar,
  poolSize,
  sceneFor,
  wrongWindowSeconds,
} from "../lib/visuals/service-discovery.ts";

const LIVE_VALUES = [undefined, INTERVAL_MIN, 5, INTERVAL_DEFAULT, 30, INTERVAL_MAX, 0, 999, "x", NaN];

test("a new instance starts critical and stays out of the pool until its check passes", () => {
  const s0 = sceneFor(0);
  for (const i of Object.values(s0.instances)) assert.equal(i.check, "critical");
  assert.equal(poolSize(0), 0);
  assert.equal(poolSize(1), POOL_SIZE);
});

test("the aha: a longer interval means more calls to the dead instance", () => {
  assert.equal(CALLS_PER_INSTANCE_PER_SECOND, 2);
  assert.equal(deadCalls(10), 20);
  assert.equal(deadCalls(1), 2);
  assert.equal(deadCalls(60), 120);
  let last = -1;
  for (let n = INTERVAL_MIN; n <= INTERVAL_MAX; n++) {
    assert.ok(deadCalls(n) > last);
    last = deadCalls(n);
  }
  assert.equal(wrongWindowSeconds(25), 25);
});

test("a crashed instance is still listed until the check fails, then it leaves the pool", () => {
  assert.equal(poolSize(4), 3);
  assert.equal(aliveCount(4), 2);
  assert.equal(sceneFor(4).instances.b.listed, true);
  assert.equal(poolSize(5), 2);
  assert.equal(sceneFor(5).instances.b.listed, false);
  assert.equal(sceneFor(5).target, "c");
});

test("the new instance starts critical and is not in the pool", () => {
  const s6 = sceneFor(6);
  assert.equal(s6.instances.b.fresh, true);
  assert.equal(s6.instances.b.check, "critical");
  assert.equal(poolSize(6), 2);
  assert.equal(aliveCount(6), 3);
});

test("failed calls start at the crash and grow with the interval", () => {
  assert.equal(deadCallsSoFar(3, 10), 0);
  assert.equal(deadCallsSoFar(4, 10), 2);
  assert.equal(deadCallsSoFar(5, 10), 20);
  assert.equal(deadCallsSoFar(7, 60), 120);
});

test("clampInterval keeps the slider in range", () => {
  assert.equal(clampInterval(0), INTERVAL_MIN);
  assert.equal(clampInterval(999), INTERVAL_MAX);
  assert.equal(clampInterval("x"), INTERVAL_DEFAULT);
  assert.equal(clampInterval(NaN), INTERVAL_DEFAULT);
  assert.equal(clampInterval(12.4), 12);
});

test("the chips work for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of LIVE_VALUES) {
      const chips = serviceDiscoveryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the interval", () => {
  assert.equal(serviceDiscoveryChips(1, undefined)[2]?.value, "10 s");
  assert.equal(serviceDiscoveryChips(1, 30)[2]?.value, "30 s");
  assert.equal(serviceDiscoveryChips(1, 3)[0]?.value, "3 / 3");
  assert.equal(serviceDiscoveryChips(3, 10).length, 3);
  assert.equal(serviceDiscoveryChips(5, 10)[3]?.value, "20");
  assert.equal(serviceDiscoveryChips(7, 60)[3]?.value, "120");
  assert.equal(serviceDiscoveryChips(4, 10)[1]?.value, "2 / 3");
});

test("the service-discovery def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "service-discovery");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every text has Bangla and the learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});
