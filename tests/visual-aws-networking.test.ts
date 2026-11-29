import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-aws-networking.ts";
import { awsNetworkingChips } from "../lib/visuals/aws-networking-chips.ts";
import { blockSize, blockedAt, delivered, gateState, gatesPassed, GATES, LAST_STEP, SCENARIOS, usableAddresses } from "../lib/visuals/aws-networking.ts";

test("the page's block sizes: /16 = 65,536 and /28 = 16", () => {
  assert.equal(blockSize(16), 65536);
  assert.equal(blockSize(28), 16);
  assert.equal(blockSize(24), 256);
});

test("AWS reserves 5 addresses per subnet: /24 has 251 usable", () => {
  assert.equal(usableAddresses(24), 251);
  assert.equal(usableAddresses(28), 11);
});

test("the aha: with all gates open the packet passes 4 of 4 and is delivered", () => {
  assert.equal(gatesPassed(LAST_STEP, "open"), 4);
  assert.equal(delivered(LAST_STEP, "open"), true);
  assert.equal(blockedAt(LAST_STEP, "open"), null);
});

test("the packet stops at the first closed gate, whatever it is", () => {
  const passed = { route: 0, ip: 1, nacl: 2, sg: 3 } as const;
  for (const g of GATES) {
    assert.equal(blockedAt(LAST_STEP, g), g);
    assert.equal(gatesPassed(LAST_STEP, g), passed[g]);
    assert.equal(delivered(LAST_STEP, g), false);
  }
});

test("gates after the closed one are skipped, and gates are pending before their step", () => {
  assert.equal(gateState(LAST_STEP, "route", "sg"), "skipped");
  assert.equal(gateState(2, "open", "route"), "pending");
  assert.equal(gateState(3, "open", "route"), "open");
  assert.equal(gateState(3, "route", "route"), "closed");
});

test("the chips follow every scenario on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...SCENARIOS]) {
      const chips = awsNetworkingChips(s, live);
      assert.ok(chips.length >= 2);
      assert.ok(chips.length <= 3);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(awsNetworkingChips(6, "open")[0]?.value, "4 / 4");
  assert.equal(awsNetworkingChips(6, "nacl")[0]?.value, "2 / 4");
  assert.equal(awsNetworkingChips(6, undefined)[0]?.value, "4 / 4");
  assert.equal(awsNetworkingChips(1, "open")[1]?.value, "251");
});

test("a blocked scenario adds a Stopped at chip", () => {
  const chips = awsNetworkingChips(6, "route");
  assert.equal(chips[0]?.value, "0 / 4");
  assert.equal(chips.at(-1)?.value, "route");
  assert.equal(awsNetworkingChips(6, "open").length, 2);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "aws-networking");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
