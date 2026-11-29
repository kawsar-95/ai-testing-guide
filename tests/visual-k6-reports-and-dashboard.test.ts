import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-reports-and-dashboard.ts";
import { k6ReportsAndDashboardChips } from "../lib/visuals/k6-reports-and-dashboard-chips.ts";
import {
  DEFAULT_DURATION,
  DURATION_MAX,
  DURATION_MIN,
  DURATION_STEP,
  MIN_SECONDS,
  barFraction,
  cleanDuration,
  enabled,
  growthRatio,
  outputsOn,
  rawBytes,
  rawRows,
  reportWritten,
  sizeLabel,
  summaryBytes,
} from "../lib/visuals/k6-reports-and-dashboard.ts";

test("the report rule: more than 3 x 10 s = 30 s", () => {
  assert.equal(MIN_SECONDS, 30);
  assert.equal(reportWritten(30), false);
  assert.equal(reportWritten(40), true);
  assert.equal(reportWritten(10), false);
});

test("the aha: raw rows grow with the run, the summary stays the same size", () => {
  assert.ok(rawRows(120) > rawRows(60) && rawRows(60) > rawRows(10));
  assert.equal(summaryBytes(), 2000);
  assert.ok(rawBytes(60) > 100 * summaryBytes());
  assert.equal(growthRatio(60), 450);
  assert.equal(rawRows(60), 4500);
});

test("sizes and bar fractions are sane", () => {
  assert.equal(sizeLabel(rawBytes(60)), "900 KB");
  assert.equal(sizeLabel(rawBytes(120)), "1.8 MB");
  assert.equal(sizeLabel(summaryBytes()), "2 KB");
  assert.equal(barFraction(rawBytes(DURATION_MAX)), 1);
  assert.ok(barFraction(summaryBytes()) < 0.01);
});

test("outputs switch on step by step and end with all four", () => {
  assert.equal(outputsOn(0), 0);
  assert.equal(outputsOn(1), 1);
  assert.equal(enabled(3).dashboard, true);
  assert.equal(enabled(4).raw, false);
  assert.equal(enabled(5).raw, true);
  assert.equal(outputsOn(6), 4);
});

test("cleanDuration keeps the live value inside the slider", () => {
  assert.equal(cleanDuration(undefined), DEFAULT_DURATION);
  assert.equal(cleanDuration("x"), DEFAULT_DURATION);
  assert.equal(cleanDuration(0), DURATION_MIN);
  assert.equal(cleanDuration(999), DURATION_MAX);
  assert.equal(cleanDuration(44), 40);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-reports-and-dashboard");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let d = DURATION_MIN; d <= DURATION_MAX; d += DURATION_STEP) {
      const chips = k6ReportsAndDashboardChips(s, d);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(k6ReportsAndDashboardChips(s, undefined).length >= 2);
  }
});

test("the chips follow the slider", () => {
  assert.equal(k6ReportsAndDashboardChips(0, undefined)[1]?.value, "60 s");
  assert.equal(k6ReportsAndDashboardChips(1, 20)[0]?.value, "1 / 4");
  assert.equal(k6ReportsAndDashboardChips(4, 20)[2]?.value, "20 s ≤ 30 s");
  assert.equal(k6ReportsAndDashboardChips(4, 60)[2]?.value, "60 s > 30 s");
  assert.equal(k6ReportsAndDashboardChips(6, 60)[3]?.value, "4500");
  assert.equal(k6ReportsAndDashboardChips(6, 120)[3]?.value, "9000");
});
