import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-devsecops-exit-codes.ts";
import { devsecopsExitCodesChips } from "../lib/visuals/devsecops-exit-codes-chips.ts";
import { TOTAL_COMMITS, commitsScanned, exitCode, failingTools, gate, hiddenFindings, visibleTools } from "../lib/visuals/devsecops-exit-codes.ts";

test("default exit codes: Semgrep 0, Trivy 0, Gitleaks 1, ZAP 2 (warnings only)", () => {
  assert.equal(exitCode("semgrep", false, false), 0);
  assert.equal(exitCode("trivy", false, false), 0);
  assert.equal(exitCode("gitleaks", false, false), 1);
  assert.equal(exitCode("zap", false, false), 2);
});

test("the aha: strict flags turn Semgrep and Trivy from 0 to 1 and the job from pass to fail", () => {
  assert.equal(gate(2, false), "pass");
  assert.equal(gate(2, true), "fail");
  assert.equal(hiddenFindings(2, false), 2);
  assert.equal(hiddenFindings(2, true), 0);
  assert.deepEqual(failingTools(2, false), []);
  assert.deepEqual(failingTools(2, true), ["semgrep", "trivy"]);
});

test("Gitleaks and ZAP already fail the job with default flags", () => {
  assert.equal(gate(3, false), "fail");
  assert.deepEqual(failingTools(4, false), ["gitleaks", "zap"]);
  assert.deepEqual(failingTools(4, true).length, 4);
});

test("continue-on-error hides the failure", () => {
  assert.equal(gate(4, true), "fail");
  assert.equal(gate(5, true), "pass");
  assert.equal(gate(5, false), "pass");
});

test("a shallow checkout scans 1 of 40 commits and Gitleaks exits 0", () => {
  assert.equal(TOTAL_COMMITS, 40);
  assert.equal(commitsScanned(5), 40);
  assert.equal(commitsScanned(6), 1);
  assert.equal(commitsScanned(2), 0);
  assert.ok(!failingTools(6, false).includes("gitleaks"));
  assert.equal(visibleTools(0).length, 0);
  assert.equal(visibleTools(6).length, 4);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "devsecops-exit-codes");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = devsecopsExitCodesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(devsecopsExitCodesChips(2, false)[0]?.value, "✓");
  assert.equal(devsecopsExitCodesChips(2, true)[0]?.value, "✗");
  assert.equal(devsecopsExitCodesChips(2, false)[1]?.value, "0 / 4");
  assert.equal(devsecopsExitCodesChips(2, true)[1]?.value, "2 / 4");
  assert.equal(devsecopsExitCodesChips(6, undefined)[2]?.value, "1 / 40");
  assert.equal(devsecopsExitCodesChips(3, undefined)[2]?.value, "40 / 40");
});
