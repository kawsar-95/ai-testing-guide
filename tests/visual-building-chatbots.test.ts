import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-building-chatbots.ts";
import { buildingChatbotsChips } from "../lib/visuals/building-chatbots-chips.ts";
import {
  KEEP_MESSAGES,
  fullMessages,
  hasSummary,
  itemsSent,
  keptMessages,
  orderState,
  tokensSent,
  turnAt,
  windowPercent,
} from "../lib/visuals/building-chatbots.ts";

test("a request at turn n carries 2n-1 messages", () => {
  assert.equal(fullMessages(1), 1);
  assert.equal(fullMessages(2), 3);
  assert.equal(fullMessages(40), 79);
});

test("the aha: without trimming the input grows, with trimming it levels off at 20", () => {
  assert.equal(keptMessages(3, true), 79);
  assert.equal(keptMessages(4, true), KEEP_MESSAGES);
  assert.equal(keptMessages(4, false), 79);
  assert.ok(tokensSent(4, true) < tokensSent(4, false));
  assert.equal(tokensSent(4, true), 4000);
});

test("the input never shrinks while turns grow, until trimming starts", () => {
  let last = 0;
  for (let s = 0; s <= 3; s++) {
    const t = tokensSent(s, true);
    assert.ok(t >= last);
    last = t;
  }
  assert.equal(turnAt(3), 40);
});

test("the summary appears from step 5 and adds one item", () => {
  assert.equal(hasSummary(4, true), false);
  assert.equal(hasSummary(5, true), true);
  assert.equal(hasSummary(5, false), false);
  assert.equal(itemsSent(5, true), 21);
  assert.equal(tokensSent(5, true), 4300);
  assert.equal(windowPercent(5, true), 27);
});

test("the order number: known early, lost by blind trim, kept by a summary, lost by a bad summary", () => {
  assert.equal(orderState(1, true), "known");
  assert.equal(orderState(3, true), "buried");
  assert.equal(orderState(4, true), "cut");
  assert.equal(orderState(5, true), "summary");
  assert.equal(orderState(7, true), "lost");
  assert.equal(orderState(5, false), "buried");
});

test("window percent is 24 at turn 10 and 99 at turn 40 without trimming", () => {
  assert.equal(windowPercent(2, true), 24);
  assert.equal(windowPercent(3, true), 99);
  assert.ok(windowPercent(6, false) >= 90);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "building-chatbots");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn && s.title.bn);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = buildingChatbotsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the trimming switch", () => {
  assert.equal(buildingChatbotsChips(4, true)[1]?.value, "20");
  assert.equal(buildingChatbotsChips(4, false)[1]?.value, "79");
  assert.equal(buildingChatbotsChips(4, undefined)[1]?.value, "20");
  assert.equal(buildingChatbotsChips(3, true)[3]?.value, "99%");
  assert.equal(buildingChatbotsChips(5, true)[2]?.value, "4300");
});
