import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-install-and-first-script.ts";
import { k6InstallAndFirstScriptChips } from "../lib/visuals/k6-install-and-first-script-chips.ts";
import {
  doneIterations,
  fmtMs,
  gapMs,
  httpReqs,
  ITERATIONS,
  iterationMs,
  reqsSent,
  REQ_MS,
  sleepOf,
  SLEEP_MAX,
  SLEEP_MIN,
  startedIterations,
  summaryShown,
  totalMs,
} from "../lib/visuals/k6-install-and-first-script.ts";

test("http_reqs is 10 whatever the sleep is", () => {
  assert.equal(ITERATIONS, 10);
  assert.equal(httpReqs(), 10);
});

test("the aha: iteration_duration is longer than the request by the sleep", () => {
  for (let s = SLEEP_MIN; s <= SLEEP_MAX; s++) {
    assert.equal(iterationMs(s) - REQ_MS, s * 1000);
    assert.equal(gapMs(s), s * 1000);
  }
  assert.ok(iterationMs(1) > REQ_MS);
  assert.equal(iterationMs(0), REQ_MS);
});

test("total time is iterations x (request + sleep): about 12 s at sleep 1, 2 s at sleep 0", () => {
  assert.equal(totalMs(1), 12000);
  assert.equal(totalMs(0), 2000);
  assert.equal(totalMs(3), 32000);
});

test("time formatting", () => {
  assert.equal(fmtMs(200), "200 ms");
  assert.equal(fmtMs(1200), "1.2 s");
  assert.equal(fmtMs(12000), "12 s");
});

test("progress of the iterations grows with the step and ends at 10", () => {
  let last = 0;
  for (let st = 0; st < DEF.steps.length; st++) {
    assert.ok(startedIterations(st) >= last);
    last = startedIterations(st);
  }
  assert.equal(doneIterations(4), 10);
  assert.equal(reqsSent(4), 10);
  assert.equal(reqsSent(0), 0);
  assert.equal(summaryShown(5), true);
  assert.equal(summaryShown(7), false);
});

test("sleepOf clamps and defaults", () => {
  assert.equal(sleepOf(undefined), 1);
  assert.equal(sleepOf(-4), 0);
  assert.equal(sleepOf(9), 3);
  assert.equal(sleepOf(2), 2);
});

test("the chips follow the slider on every step", () => {
  for (let st = 0; st < DEF.steps.length; st++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = k6InstallAndFirstScriptChips(st, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const at = (st: number, live: unknown, label: string) => k6InstallAndFirstScriptChips(st, live).find((c) => c.label.en === label)?.value;
  assert.equal(at(4, 1, "iteration_duration"), "1.2 s");
  assert.equal(at(4, 0, "iteration_duration"), "200 ms");
  assert.equal(at(4, 3, "Total run"), "32 s");
  assert.equal(at(4, undefined, "Total run"), "12 s");
  assert.equal(at(7, 0, "http_reqs"), "10");
  assert.equal(at(7, 3, "http_reqs"), "10");
  assert.equal(at(0, 1, "http_reqs"), "0");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-install-and-first-script");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
