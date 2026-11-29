import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-security-assistant.ts";
import { aiSecurityAssistantChips } from "../lib/visuals/ai-security-assistant-chips.ts";
import { CLAIMS, INVENTED, SECRETS_SENT, asVerify, claimStates, claimsMade, falseInReport, provenCount, reportCount, unseenCommands } from "../lib/visuals/ai-security-assistant.ts";

const HAS_BN = /[\u0980-\u09FF]/;

test("the aha numbers: verified the report has 4 proven, trusted it has 5 with 1 false", () => {
  assert.equal(CLAIMS, 5);
  assert.equal(INVENTED, 1);
  assert.equal(reportCount(3, true), 4);
  assert.equal(reportCount(3, false), 5);
  assert.equal(falseInReport(3, true), 0);
  assert.equal(falseInReport(3, false), 1);
  assert.equal(provenCount(3, true), 4);
  assert.equal(provenCount(3, false), 0);
});

test("nothing is claimed before step 1 and the report is empty before step 3", () => {
  assert.equal(claimsMade(0), 0);
  assert.equal(claimsMade(1), CLAIMS);
  assert.equal(reportCount(2, true), 0);
  assert.deepEqual(claimStates(0, true), Array(CLAIMS).fill("none"));
  assert.deepEqual(claimStates(1, false), Array(CLAIMS).fill("proposed"));
});

test("verifying drops the invented claim; trusting keeps it in the report", () => {
  assert.equal(claimStates(3, true).filter((s) => s === "dropped").length, 1);
  assert.equal(claimStates(3, false).filter((s) => s === "false-in-report").length, 1);
  assert.equal(claimStates(2, false).filter((s) => s === "proposed").length, CLAIMS);
});

test("an unseen command runs only when you trust and reach step 7", () => {
  assert.equal(unseenCommands(7, false), 1);
  assert.equal(unseenCommands(7, true), 0);
  assert.equal(unseenCommands(6, false), 0);
});

test("the switch defaults to verify and no secret is ever sent", () => {
  assert.equal(asVerify(undefined), true);
  assert.equal(asVerify(false), false);
  assert.equal(SECRETS_SENT, 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-security-assistant");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(HAS_BN.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiSecurityAssistantChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && HAS_BN.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(aiSecurityAssistantChips(3, true)[0]?.value, "4 / 5");
  assert.equal(aiSecurityAssistantChips(3, false)[0]?.value, "0 / 5");
  assert.equal(aiSecurityAssistantChips(3, true)[2]?.value, "0");
  assert.equal(aiSecurityAssistantChips(3, false)[2]?.value, "1");
  assert.equal(aiSecurityAssistantChips(7, false)[3]?.value, "1");
  assert.equal(aiSecurityAssistantChips(7, true)[3]?.value, "0");
  assert.equal(aiSecurityAssistantChips(0, undefined)[1]?.value, "0");
});
