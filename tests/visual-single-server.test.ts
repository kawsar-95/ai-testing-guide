import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-single-server.ts";
import { singleServerChips } from "../lib/visuals/single-server-chips.ts";
import {
  MAX_VISITORS,
  MIN_VISITORS,
  PART_IDS,
  cpuPct,
  diskPct,
  featuresUp,
  gaugeLevel,
  isDown,
  loginMs,
  partState,
  ramPct,
  visitorsFor,
} from "../lib/visuals/single-server.ts";

test("six parts share one box", () => {
  assert.deepEqual([...PART_IDS], ["nginx", "app", "mysql", "files", "logs", "cron"]);
});

test("the aha: gauges rise together and a crash stops all six parts", () => {
  assert.ok(cpuPct(300) < 10 && ramPct(300) < 10);
  assert.equal(cpuPct(10000), 100);
  assert.equal(ramPct(10000), 100);
  assert.ok(cpuPct(2500) > cpuPct(300) && ramPct(2500) > ramPct(300) && diskPct(2, 2500) > diskPct(2, 300));
  assert.equal(featuresUp(5, 10000), 0);
  for (const id of PART_IDS) assert.equal(partState(id, 5, 10000), "down");
});

test("200 to 500 visitors is calm: nothing busy, 6 of 6", () => {
  for (const v of [200, 500]) {
    assert.ok(cpuPct(v) <= 10);
    assert.equal(featuresUp(1, v), 6);
    for (const id of PART_IDS) assert.equal(partState(id, 3, v), "ok");
  }
});

test("the server survives a low load even at the failing step", () => {
  assert.equal(isDown(5, 300), false);
  assert.equal(featuresUp(6, 300), 6);
  assert.equal(isDown(4, 10000), false);
});

test("downloads make the login slower", () => {
  assert.ok(loginMs(4, 7500) > loginMs(3, 7500));
  assert.ok(loginMs(4, 10000) > loginMs(4, 300));
  assert.equal(partState("files", 4, 7500), "busy");
  assert.equal(partState("logs", 4, 7500), "ok");
});

test("visitors follow the slider, clamped, or the step's example", () => {
  assert.equal(visitorsFor(0, undefined), 300);
  assert.equal(visitorsFor(5, undefined), 10000);
  assert.equal(visitorsFor(0, 4000), 4000);
  assert.equal(visitorsFor(0, 999999), MAX_VISITORS);
  assert.equal(visitorsFor(0, 1), MIN_VISITORS);
  assert.equal(gaugeLevel(95), "hot");
  assert.equal(gaugeLevel(70), "warm");
  assert.equal(gaugeLevel(20), "ok");
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_VISITORS, 500, 5000, 7500, MAX_VISITORS]) {
      const chips = singleServerChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values come from the rules", () => {
  assert.equal(singleServerChips(1, undefined)[0]?.value, "300");
  assert.equal(singleServerChips(1, 5000)[0]?.value, "5000");
  assert.equal(singleServerChips(1, 5000)[1]?.value, "100 %");
  assert.equal(singleServerChips(1, undefined)[2]?.value, "6 / 6");
  assert.equal(singleServerChips(5, 10000)[2]?.value, "0 / 6");
  assert.equal(singleServerChips(5, 300)[2]?.value, "6 / 6");
  assert.equal(singleServerChips(3, 5000).length, 3);
  assert.equal(singleServerChips(4, 5000).length, 4);
  assert.equal(singleServerChips(6, 10000)[3]?.value, "—");
});

test("the def has 5 to 8 steps, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "single-server");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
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
