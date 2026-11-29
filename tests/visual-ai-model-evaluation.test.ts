import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-model-evaluation.ts";
import { aiModelEvaluationChips } from "../lib/visuals/ai-model-evaluation-chips.ts";
import { HUMAN_RATINGS, K_DEFAULT, K_MAX, K_MIN, P, SAMPLE_RUN, TARGET, TASKS, clampK, passAllK, passAtK, pct, sampleAllPass, trialsAt } from "../lib/visuals/ai-model-evaluation.ts";

const words = (s: string) => s.trim().split(/\s+/).length;
const BANGLA = /[\u0980-\u09FF]/;

test("the page numbers: p 0.75, target 95%, 150 tasks, 50 human ratings", () => {
  assert.equal(P, 0.75);
  assert.equal(TARGET, 0.95);
  assert.equal(TASKS, 150);
  assert.equal(HUMAN_RATINGS, 50);
});

test("the aha: at k = 3 pass@k is 98.4% and passes, pass^k is 42.2% and misses", () => {
  assert.equal(pct(passAtK(3)), "98.4%");
  assert.equal(pct(passAllK(3)), "42.2%");
  assert.ok(passAtK(3) >= TARGET);
  assert.ok(passAllK(3) < TARGET);
});

test("pass@k rises and pass^k falls as k grows; both equal p at k = 1", () => {
  assert.equal(passAtK(1), P);
  assert.equal(passAllK(1), P);
  for (let k = K_MIN + 1; k <= K_MAX; k++) {
    assert.ok(passAtK(k) > passAtK(k - 1));
    assert.ok(passAllK(k) < passAllK(k - 1));
  }
});

test("pct never shows 100% for a value below 1", () => {
  assert.equal(pct(1), "100.0%");
  assert.notEqual(pct(passAtK(K_MAX)), "100.0%");
});

test("trials run: none before step 3, one at step 3, k after", () => {
  assert.equal(trialsAt(0, 5), 0);
  assert.equal(trialsAt(2, 5), 0);
  assert.equal(trialsAt(3, 5), 1);
  assert.equal(trialsAt(4, 5), 5);
  assert.equal(trialsAt(6, undefined), K_DEFAULT);
  assert.equal(clampK(99), K_MAX);
  assert.equal(clampK(-3), K_MIN);
  assert.equal(SAMPLE_RUN.length, K_MAX);
  assert.ok(sampleAllPass(3));
  assert.ok(!sampleAllPass(K_MAX));
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-model-evaluation");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
  }
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(t.en && BANGLA.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every k", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: K_MAX }, (_, i) => i + 1)]) {
      const chips = aiModelEvaluationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("chip values follow the slider and show the aha at k = 3", () => {
  const at3 = aiModelEvaluationChips(5, 3);
  assert.equal(at3[0]?.value, "3");
  assert.equal(at3[1]?.value, "98.4%");
  assert.equal(at3[2]?.value, "42.2%");
  assert.equal(aiModelEvaluationChips(5, undefined)[2]?.value, "42.2%");
  assert.equal(aiModelEvaluationChips(5, 8)[0]?.value, "8");
  assert.equal(aiModelEvaluationChips(0, 8)[0]?.value, "95.0%");
  assert.equal(aiModelEvaluationChips(3, 8)[0]?.value, "1");
});
