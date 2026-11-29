import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-rag-failure-triage.ts";
import { ragFailureTriageChips } from "../lib/visuals/rag-failure-triage-chips.ts";
import { CHUNK_TOKENS, K, MODES, TOKEN_LIMIT, parseMode, passes, revealed, sceneFor, verdictAt } from "../lib/visuals/rag-failure-triage.ts";

const words = (s: string) => s.trim().split(/\s+/).length;

test("the example matches the page: k = 5, 800 token limit", () => {
  assert.equal(K, 5);
  assert.equal(TOKEN_LIMIT, 800);
});

test("context mismatch and generation failure retrieve well: precision 0.6, recall 1.0 (the page's pass marks)", () => {
  for (const mode of ["mismatch", "generation"] as const) {
    const s = sceneFor(mode);
    assert.equal(s.precision, 0.6);
    assert.equal(s.recall, 1);
    assert.deepEqual(passes(s), { precision: true, recall: true });
  }
});

test("retrieval failure scores 0 and fails both pass marks; the gap case has no recall", () => {
  const r = sceneFor("retrieval");
  assert.equal(r.precision, 0);
  assert.equal(r.recall, 0);
  assert.deepEqual(passes(r), { precision: false, recall: false });
  assert.equal(sceneFor("gap").recall, null);
});

test("the first no names the failure mode: Q1, Q2, Q3, Q4", () => {
  assert.deepEqual(MODES.map((m) => sceneFor(m).verdict), [0, 1, 2, 3]);
  assert.equal(verdictAt(2, "retrieval"), 0);
  assert.equal(verdictAt(2, "mismatch"), null);
  assert.equal(verdictAt(3, "mismatch"), 1);
  assert.equal(verdictAt(5, "gap"), 3);
  assert.equal(revealed(1), 0);
  assert.equal(revealed(5), 4);
});

test("a mismatch keeps the relevant chunks out of the prompt; tokens stay under 800 in the example", () => {
  const m = sceneFor("mismatch");
  assert.ok(m.chunks.every((c) => !(c.relevant && c.inPrompt)));
  assert.equal(m.tokens, 2 * CHUNK_TOKENS);
  for (const mode of MODES) assert.ok(sceneFor(mode).tokens < TOKEN_LIMIT);
  assert.equal(sceneFor("generation").tokens, 750);
});

test("parseMode falls back to retrieval", () => {
  assert.equal(parseMode(undefined), "retrieval");
  assert.equal(parseMode("nope"), "retrieval");
  assert.equal(parseMode("gap"), "gap");
});

test("the DEF has 5 to 8 steps, the right id, captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "rag-failure-triage");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40);
    assert.ok(words(s.body.bn) <= 40);
    const changed = s.changed ?? [];
    assert.ok(changed.length >= 1 && changed.length <= 2);
    for (const c of changed) assert.ok(words(c.text.en) <= 8);
  }
});

test("every def text has real Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  const learn = DEF.learn ?? [];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of learn) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...MODES]) {
      const chips = ragFailureTriageChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the failure mode", () => {
  const byLabel = (step: number, live: string) => Object.fromEntries(ragFailureTriageChips(step, live).map((c) => [c.label.en, c.value]));
  assert.equal(byLabel(1, "mismatch")["Precision@5"], "0.60");
  assert.equal(byLabel(1, "mismatch")["Recall@5"], "1.00");
  assert.equal(byLabel(1, "retrieval")["Recall@5"], "0.00");
  assert.equal(byLabel(1, "gap")["Recall@5"], "—");
  assert.equal(byLabel(3, "mismatch")["First “no”"], "Q2");
  assert.equal(byLabel(3, "generation")["First “no”"], "—");
  assert.equal(byLabel(7, "generation")["Prompt tokens"], "750 / 800");
});
