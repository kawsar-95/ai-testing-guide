import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-agents-observability-and-evals.ts";
import { aiAgentsObservabilityAndEvalsChips as chipsFor } from "../lib/visuals/ai-agents-observability-and-evals-chips.ts";
import { K_MAX, K_MIN, RUNS, SPANS, TRACE_SECONDS, passAll, passAt, pct, slowSeconds, slowShare, tryOutcomes, WRONG_CELLS, WRONG_GRADES } from "../lib/visuals/ai-agents-observability-and-evals.ts";

test("the trace spans are the page's and the tool span is the slowest", () => {
  assert.equal(TRACE_SECONDS, 9.8);
  assert.equal(slowSeconds(), 7.9);
  assert.equal(slowShare(), 81);
  const children = SPANS.slice(1);
  const max = Math.max(...children.map((s) => s.dur));
  assert.equal(children.find((s) => s.dur === max)?.name, "lookup_order");
  const tool = SPANS[2]!;
  assert.ok(tool.start + tool.dur <= TRACE_SECONDS);
});

test("30 tasks times 5 trials is 150 runs", () => {
  assert.equal(RUNS, 150);
});

test("the aha: at k = 5 pass@k is 99.97% and pass^k is 32.77%", () => {
  assert.equal(pct(passAt(5)), "99.97%");
  assert.equal(pct(passAll(5)), "32.77%");
});

test("as k grows pass@k rises and pass^k falls", () => {
  for (let k = K_MIN; k < K_MAX; k++) {
    assert.ok(passAt(k + 1) > passAt(k));
    assert.ok(passAll(k + 1) < passAll(k));
  }
  assert.ok(Math.abs(passAt(1) - passAll(1)) < 1e-9);
});

test("pct never shows 100% for a chance below 1", () => {
  assert.equal(pct(passAt(K_MAX)), ">99.99%");
  assert.equal(pct(1), "100.00%");
});

test("the example try row has one wrong grade that the fix removes", () => {
  assert.equal(tryOutcomes(4).filter((x) => !x).length, 1);
  assert.ok(tryOutcomes(7).every(Boolean));
  assert.equal(WRONG_CELLS.length, WRONG_GRADES);
});

test("the DEF has 5 to 8 steps, the right id, short captions", () => {
  assert.equal(DEF.id, "ai-agents-observability-and-evals");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every Text has English and Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, /[\u0980-\u09FF]/);
  }
});

test("chips exist for every step and every k", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: K_MAX }, (_, i) => i + 1)]) {
      const chips = chipsFor(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(chipsFor(5, undefined)[0]?.value, "99.97%");
  assert.equal(chipsFor(5, 5)[1]?.value, "32.77%");
  assert.equal(chipsFor(5, 1)[0]?.value, "80.00%");
  assert.equal(chipsFor(5, 1)[1]?.value, "80.00%");
  assert.equal(chipsFor(4, 3)[1]?.value, "150");
});
