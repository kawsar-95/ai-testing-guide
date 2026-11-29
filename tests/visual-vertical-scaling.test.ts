import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vertical-scaling.ts";
import { verticalScalingChips } from "../lib/visuals/vertical-scaling-chips.ts";
import { capacityX, cpuPct, cpusAt, isDown, ramPct, responseMs, sceneFor, SIZES, slowAt, toLive } from "../lib/visuals/vertical-scaling.ts";

test("the aha: CPU falls from 95% to 24% at 8 CPU, capacity is 4x", () => {
  assert.equal(cpuPct(2), 95);
  assert.equal(cpuPct(8), 24);
  assert.equal(cpuPct(16), 12);
  assert.equal(capacityX(8), 4);
  assert.equal(ramPct(4), 95);
  assert.equal(ramPct(16), 24);
});

test("a slow query keeps the database time, so more CPU helps less", () => {
  assert.equal(responseMs(2, false), 700);
  assert.equal(responseMs(8, false), 250);
  assert.equal(responseMs(8, true), 550);
  assert.equal(responseMs(16, true), 475);
  const gainFast = responseMs(2, false) - responseMs(16, false);
  const gainSlow = responseMs(2, true) - responseMs(16, true);
  assert.ok(gainSlow < responseMs(2, true) * 0.6 && gainFast > responseMs(2, false) * 0.7);
});

test("steps pick the size: small first, the picked size, then the top size at the ceiling", () => {
  assert.equal(cpusAt(0, 8), 2);
  assert.equal(cpusAt(1, 16), 2);
  assert.equal(cpusAt(3, 8), 8);
  assert.equal(cpusAt(6, 2), 16);
  assert.equal(slowAt(3, true), false);
  assert.equal(slowAt(5, true), true);
  assert.equal(slowAt(5, false), false);
});

test("the server is down during the restart and after the crash", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].filter(isDown), [1, 7]);
  assert.equal(sceneFor(7, toLive(undefined)).down, true);
});

test("toLive falls back to the default for bad input", () => {
  assert.deepEqual(toLive(null), { cpus: 8, slow: true });
  assert.deepEqual(toLive({ cpus: 3, slow: "x" }), { cpus: 8, slow: true });
  assert.deepEqual(toLive({ cpus: 16, slow: false }), { cpus: 16, slow: false });
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const size of SIZES) {
      for (const slow of [true, false]) {
        const chips = verticalScalingChips(s, { cpus: size.cpus, slow });
        assert.ok(chips.length >= 2 && chips.length <= 4);
        for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
      }
    }
    assert.ok(verticalScalingChips(s, undefined).length >= 2);
  }
});

test("chips follow the controls", () => {
  assert.equal(verticalScalingChips(0, undefined)[0]?.value, "95%");
  assert.equal(verticalScalingChips(2, { cpus: 8, slow: true })[0]?.value, "24%");
  assert.equal(verticalScalingChips(2, { cpus: 8, slow: true })[1]?.value, "4x");
  assert.equal(verticalScalingChips(3, { cpus: 8, slow: true })[2]?.value, "250 ms");
  assert.equal(verticalScalingChips(5, { cpus: 8, slow: true })[2]?.value, "550 ms");
  assert.equal(verticalScalingChips(5, { cpus: 8, slow: false })[2]?.value, "250 ms");
  assert.equal(verticalScalingChips(6, { cpus: 2, slow: true })[0]?.value, "12%");
  assert.equal(verticalScalingChips(1, undefined).length, 4);
  assert.equal(verticalScalingChips(7, undefined)[2]?.value, "–");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "vertical-scaling");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every bn has Bangla letters", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
