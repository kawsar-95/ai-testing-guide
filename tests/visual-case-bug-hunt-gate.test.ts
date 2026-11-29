import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-case-bug-hunt-gate.ts";
import { caseBugHuntGateChips } from "../lib/visuals/case-bug-hunt-gate-chips.ts";
import { approvedCount, flaggedCount, gateAt, gateFor, inReport, rejectedCount, round1, round2, wrongInReport, CHECKS, ROUND1_BUGS, ROUND2_CLAIMS, ROUND2_REJECTED, SEVERITY } from "../lib/visuals/case-bug-hunt-gate.ts";

test("the page's numbers: 6 bugs, 5 code-only claims, 4 rejected, 10 checks", () => {
  assert.equal(ROUND1_BUGS, 6);
  assert.equal(ROUND2_CLAIMS, 5);
  assert.equal(ROUND2_REJECTED, 4);
  assert.equal(CHECKS, 10);
  assert.equal(SEVERITY.high + SEVERITY.medium + SEVERITY.low, 7);
});

test("the gate is PASS only when every bug is approved", () => {
  assert.equal(gateFor(["approved", "approved"]), "PASS");
  assert.equal(gateFor(["approved", "flagged"]), "BLOCKED");
  assert.equal(gateFor(["approved", "rejected"]), "BLOCKED");
  assert.equal(gateFor([]), "BLOCKED");
});

test("round 1: BLOCKED with 6 flagged, then PASS with 6 approved", () => {
  assert.equal(gateAt(2, true), "BLOCKED");
  assert.equal(flaggedCount(2, true), 6);
  assert.equal(rejectedCount(2, true), 0);
  assert.equal(gateAt(3, true), "PASS");
  assert.equal(approvedCount(3, true), 6);
  assert.equal(round1(3, true).length, 6);
});

test("round 2: 4 of 5 rejected, 1 approved, final report has 7 bugs", () => {
  assert.equal(round2(3, true).length, 0);
  assert.equal(round2(5, true).length, 5);
  assert.equal(rejectedCount(5, true), 4);
  assert.equal(approvedCount(5, true), 7);
  assert.equal(gateAt(5, true), "PASS");
  assert.equal(inReport(5, true), 0);
  assert.equal(inReport(6, true), 7);
});

test("the aha: reviewer off lets all 11 claims in, including the 4 wrong ones", () => {
  assert.equal(gateAt(6, false), "off");
  assert.equal(inReport(6, false), 11);
  assert.equal(wrongInReport(6, false), 4);
  assert.equal(wrongInReport(6, true), 0);
  assert.ok(inReport(6, false) > inReport(6, true));
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "case-bug-hunt-gate");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are inside the step range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = caseBugHuntGateChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the switch", () => {
  assert.equal(caseBugHuntGateChips(2, true)[0]?.value, "BLOCKED");
  assert.equal(caseBugHuntGateChips(2, true)[1]?.value, "6 / 0");
  assert.equal(caseBugHuntGateChips(5, undefined)[1]?.value, "0 / 4");
  assert.equal(caseBugHuntGateChips(6, true)[3]?.value, "7");
  assert.equal(caseBugHuntGateChips(6, false)[3]?.value, "11");
  assert.equal(caseBugHuntGateChips(6, false)[0]?.value, "OFF");
});
