import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-what-is-performance-testing.ts";
import { k6WhatIsPerformanceTestingChips } from "../lib/visuals/k6-what-is-performance-testing-chips.ts";
import {
  CAPACITY,
  MAX_USERS,
  STEP_USERS,
  errorPct,
  latencyMs,
  loadState,
  passesSlo,
  throughput,
  usersFor,
} from "../lib/visuals/k6-what-is-performance-testing.ts";

const chips = k6WhatIsPerformanceTestingChips;
const value = (step: number, live: unknown, label: string) => chips(step, live).find((c) => c.label.en === label)?.value;

test("below the capacity: latency 200 ms, no errors, throughput follows the users", () => {
  for (const u of [1, 10, 200, 299, 300]) {
    assert.equal(latencyMs(u), 200);
    assert.equal(errorPct(u), 0);
    assert.equal(throughput(u), u);
  }
});

test("the aha: past 300 users throughput is flat while latency and errors rise", () => {
  assert.equal(throughput(600), 300);
  assert.equal(throughput(MAX_USERS), CAPACITY);
  assert.equal(latencyMs(600), 400);
  assert.equal(latencyMs(1000), 667);
  assert.equal(errorPct(600), 50);
  assert.equal(errorPct(1000), 70);
  for (let u = CAPACITY; u < MAX_USERS; u += 50) {
    assert.ok(latencyMs(u + 50) > latencyMs(u));
    assert.ok(errorPct(u + 50) >= errorPct(u));
  }
});

test("load state: room, full, over", () => {
  assert.equal(loadState(299), "ok");
  assert.equal(loadState(300), "full");
  assert.equal(loadState(301), "over");
});

test("usersFor uses the step until the slider moves, and clamps the slider", () => {
  assert.equal(STEP_USERS.length, DEF.steps.length);
  assert.equal(usersFor(0, undefined), 1);
  assert.equal(usersFor(3, undefined), 300);
  assert.equal(usersFor(5, undefined), 1000);
  assert.equal(usersFor(2, 450), 450);
  assert.equal(usersFor(2, 5000), MAX_USERS);
  assert.equal(usersFor(2, -4), 1);
});

test("the example SLO passes at 200 users and fails at 600", () => {
  assert.equal(passesSlo(200), true);
  assert.equal(passesSlo(300), true);
  assert.equal(passesSlo(600), false);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 10, 300, 301, 600, 1000]) {
      const list = chips(s, live);
      assert.ok(list.length >= 2 && list.length <= 4);
      for (const c of list) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(value(0, undefined, "Response time"), "200 ms");
  assert.equal(value(0, 600, "Response time"), "400 ms");
  assert.equal(value(0, 600, "Throughput"), "300 req/s");
  assert.equal(value(0, 600, "Error rate"), "50%");
  assert.equal(value(4, undefined, "Error rate"), "50%");
  assert.equal(value(5, undefined, "Error rate"), "70%");
  assert.equal(value(3, 150, "Users"), "150");
  assert.equal(value(6, 100, "SLO"), "✓");
  assert.equal(value(6, undefined, "SLO"), "✗");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-what-is-performance-testing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});
