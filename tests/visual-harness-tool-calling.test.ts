import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-tool-calling.ts";
import { harnessToolCallingChips } from "../lib/visuals/harness-tool-calling-chips.ts";
import { ORDER_ID, RETRY_CAP, TOOL_FIELDS, TOOL_USE_ID, flowOf, idMatches, linkState, reply, retriesAt, toolResult } from "../lib/visuals/harness-tool-calling.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("a tool definition has three fields and the request has the page's ids", () => {
  assert.deepEqual([...TOOL_FIELDS], ["name", "description", "input_schema"]);
  assert.equal(TOOL_USE_ID, "toolu_01A");
  assert.equal(ORDER_ID, "A-1001");
});

test("the aha: the result carries the same id, and a failure sets is_error", () => {
  assert.ok(idMatches());
  assert.equal(toolResult(true).tool_use_id, TOOL_USE_ID);
  assert.equal(toolResult(true).is_error, false);
  assert.equal(toolResult(true).content, "delivered");
  assert.equal(toolResult(false).tool_use_id, TOOL_USE_ID);
  assert.equal(toolResult(false).is_error, true);
});

test("retries stay at 0 on success and reach the example cap of 3 on failure", () => {
  for (let s = 0; s < 8; s++) assert.equal(retriesAt(s, true), 0);
  assert.equal(retriesAt(5, false), 0);
  assert.equal(retriesAt(6, false), 1);
  assert.equal(retriesAt(7, false), RETRY_CAP);
  assert.equal(RETRY_CAP, 3);
});

test("links and dots follow the flow", () => {
  assert.equal(linkState(1, 0, true), "idle");
  assert.equal(linkState(1, 2, true), "request");
  assert.equal(linkState(2, 4, true), "request");
  assert.equal(linkState(2, 5, true), "response");
  assert.equal(linkState(1, 6, false), "request");
  assert.equal(linkState(1, 6, true), "response");
  assert.equal(flowOf(2, 5, true), "rev");
  assert.equal(flowOf(1, 3, true), null);
});

test("the reply is the delivered text on success and a retry then a message on failure", () => {
  assert.equal(reply(5, true), null);
  assert.equal(reply(6, true), "Your order was delivered.");
  assert.equal(reply(6, false), "calls get_order again");
  assert.notEqual(reply(7, false), "Your order was delivered.");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "harness-tool-calling");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has English and real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, BANGLA);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips follow every step and both values of the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = harnessToolCallingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(harnessToolCallingChips(0, undefined)[0]?.value, "3");
  assert.equal(harnessToolCallingChips(0, true)[1]?.value, "—");
  assert.equal(harnessToolCallingChips(5, true)[1]?.value, "✓ toolu_01A");
  assert.equal(harnessToolCallingChips(7, true)[2]?.value, "0 / 3");
  assert.equal(harnessToolCallingChips(7, false)[2]?.value, "3 / 3");
  assert.equal(harnessToolCallingChips(5, false)[3]?.value, "is_error");
  assert.equal(harnessToolCallingChips(5, true)[3]?.value, "ok");
});
