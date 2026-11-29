import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-test-types.ts";
import { k6TestTypesChips } from "../lib/visuals/k6-test-types-chips.ts";
import {
  BREAKPOINT_ABORT_SECONDS,
  TEST_TYPES,
  asTestType,
  axisFraction,
  durationSeconds,
  formatDuration,
  optionsText,
  peak,
  percentOfCapacity,
  points,
  serverState,
  typeAtStep,
} from "../lib/visuals/k6-test-types.ts";

test("the peaks are the page's example numbers", () => {
  assert.equal(peak("smoke"), 3);
  assert.equal(peak("load"), 100);
  assert.equal(peak("stress"), 200);
  assert.equal(peak("spike"), 2000);
  assert.equal(peak("soak"), 100);
  assert.ok(peak("breakpoint") < 20000);
});

test("the durations are the sums of the stage lists", () => {
  assert.equal(durationSeconds("smoke"), 10);
  assert.equal(durationSeconds("load"), 2400);
  assert.equal(durationSeconds("stress"), 2700);
  assert.equal(durationSeconds("spike"), 180);
  assert.equal(durationSeconds("soak"), 28800 + 600);
  assert.equal(durationSeconds("breakpoint"), BREAKPOINT_ABORT_SECONDS);
  assert.ok(BREAKPOINT_ABORT_SECONDS < 7200);
  assert.equal(formatDuration(2400), "40 min");
  assert.equal(formatDuration(29400), "8 h 10 min");
});

test("the aha: six different curves, and the server state follows the load", () => {
  const shapes = new Set(TEST_TYPES.map((t) => JSON.stringify(points(t))));
  assert.equal(shapes.size, 6);
  assert.equal(serverState("smoke"), "fine");
  assert.equal(serverState("load"), "fine");
  assert.equal(serverState("stress"), "strained");
  assert.equal(serverState("spike"), "failing");
  assert.equal(serverState("breakpoint"), "failing");
  assert.ok(percentOfCapacity("spike") > 100);
});

test("smoke is flat, spike has no plateau, soak has a long plateau, breakpoint only rises", () => {
  const smoke = points("smoke");
  assert.ok(smoke.every((p) => p.v === 3));
  const spike = points("spike");
  assert.equal(spike.filter((p) => p.v === 2000).length, 1);
  const soak = points("soak");
  assert.equal(soak[1]?.v, soak[2]?.v);
  assert.ok(((soak[2]?.t ?? 0) - (soak[1]?.t ?? 0)) > 8 * 3600 - 1);
  const bp = points("breakpoint");
  assert.ok((bp[1]?.v ?? 0) > (bp[0]?.v ?? 0));
  assert.ok(optionsText("load").includes("5m→100"));
});

test("the axis stays between 0 and 1", () => {
  for (const t of TEST_TYPES) {
    for (const p of points(t)) {
      const f = axisFraction(t, p.v);
      assert.ok(f >= 0 && f <= 1);
    }
  }
});

test("the steps show a type each, and a live value wins over the step", () => {
  assert.equal(typeAtStep(0), "smoke");
  assert.equal(typeAtStep(5), "breakpoint");
  assert.equal(asTestType(undefined, 3), "spike");
  assert.equal(asTestType("soak", 0), "soak");
  assert.equal(asTestType("nonsense", 1), "load");
});

test("the DEF has 5 to 8 steps, the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "k6-test-types");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the chosen type on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...TEST_TYPES]) {
      const chips = k6TestTypesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k6TestTypesChips(0, undefined)[0]?.value, "3 VUs");
  assert.equal(k6TestTypesChips(0, "spike")[0]?.value, "2000 VUs");
  assert.equal(k6TestTypesChips(0, "load")[1]?.value, "40 min");
  assert.equal(k6TestTypesChips(0, "spike")[2]?.value, "400 %");
  assert.equal(k6TestTypesChips(5, undefined)[0]?.value, "12000/s");
});
