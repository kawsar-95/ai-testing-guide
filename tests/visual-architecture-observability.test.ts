import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-architecture-observability.ts";
import { architectureObservabilityChips } from "../lib/visuals/architecture-observability-chips.ts";
import {
  LOG_LINES,
  OTHERS_MS,
  SMS_MAX_MS,
  SMS_MIN_MS,
  SMS_PAGE_MS,
  SMS_STEP_MS,
  fmtMs,
  idShared,
  joinedLines,
  sharePercent,
  slowestId,
  spansFor,
  totalMs,
  viewFor,
} from "../lib/visuals/architecture-observability.ts";

const LIVES: number[] = [];
for (let ms = SMS_MIN_MS; ms <= SMS_MAX_MS; ms += SMS_STEP_MS) LIVES.push(ms);

test("the aha: the SMS span is 2.5 s of a 3 s trace, 83%", () => {
  assert.equal(SMS_PAGE_MS, 2500);
  assert.equal(totalMs(SMS_PAGE_MS), 3000);
  assert.equal(sharePercent(SMS_PAGE_MS), 83);
  assert.equal(slowestId(SMS_PAGE_MS), "sms");
});

test("total is the other spans plus the SMS call, share grows with the SMS time", () => {
  assert.equal(OTHERS_MS, 500);
  let lastShare = 0;
  for (const ms of LIVES) {
    assert.equal(totalMs(ms), OTHERS_MS + ms);
    assert.ok(sharePercent(ms) >= lastShare);
    lastShare = sharePercent(ms);
  }
});

test("spans: the gateway covers the trace and the children do not overlap", () => {
  for (const ms of LIVES) {
    const [gateway, ...kids] = spansFor(ms);
    assert.equal(gateway?.durMs, totalMs(ms));
    let end = 100;
    for (const k of kids) {
      assert.equal(k.startMs, end);
      end = k.startMs + k.durMs;
    }
    assert.equal(end, totalMs(ms));
  }
});

test("the slowest child is the SMS span except for a very short SMS call", () => {
  assert.equal(slowestId(100), "backend");
  assert.equal(slowestId(400), "sms");
  assert.equal(fmtMs(300), "300 ms");
  assert.equal(fmtMs(3000), "3 s");
  assert.equal(fmtMs(2500), "2.5 s");
});

test("the trace ID joins the log lines of one request, and step 7 removes it", () => {
  assert.equal(idShared(2), false);
  assert.equal(idShared(3), true);
  assert.equal(idShared(7), false);
  assert.equal(joinedLines(3), LOG_LINES.filter((l) => l.id === LOG_LINES[0]?.id).length);
  assert.equal(joinedLines(7), 0);
  assert.equal(viewFor(1), "metrics");
  assert.equal(viewFor(2), "logs");
  assert.equal(viewFor(5), "trace");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "architecture-observability");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla letters", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...LIVES]) {
      const chips = architectureObservabilityChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider from the trace step on", () => {
  const at = (live: number | undefined) => architectureObservabilityChips(5, live);
  assert.equal(at(undefined)[2]?.value, "3 s");
  assert.equal(at(undefined)[3]?.value, "83%");
  assert.equal(at(2500)[2]?.value, "3 s");
  assert.equal(at(1000)[2]?.value, "1.5 s");
  assert.equal(at(1000)[3]?.value, "67%");
  assert.equal(at(100)[3]?.value, "17%");
  assert.equal(architectureObservabilityChips(0, 1000).length, 2);
  assert.equal(architectureObservabilityChips(0, 1000)[0]?.value, "300 ms");
  assert.equal(architectureObservabilityChips(1, 1000)[0]?.value, "300 ms → 3 s");
});
