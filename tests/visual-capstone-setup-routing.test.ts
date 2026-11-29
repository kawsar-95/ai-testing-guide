import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-capstone-setup-routing.ts";
import { capstoneSetupRoutingChips } from "../lib/visuals/capstone-setup-routing-chips.ts";
import { CHUNKS_MERGED, Q_FOLLOW, Q_MANAGER, Q_ORDER, Q_POLICY, route, stateAt } from "../lib/visuals/capstone-setup-routing.ts";

test("route() matches the page's three test cases", () => {
  assert.equal(route(Q_ORDER.en, null), "check_order");
  assert.equal(route(Q_POLICY.en, null), "search_docs");
  assert.equal(route(Q_MANAGER.en, null), "escalate");
});

test("a handoff phrase wins even with an order id", () => {
  assert.equal(route("Talk to a human about order #4821", null), "escalate");
});

test("the aha: the follow-up reaches check_order only if order_id is kept", () => {
  assert.equal(route(Q_FOLLOW.en, "4821"), "check_order");
  assert.equal(route(Q_FOLLOW.en, null), "search_docs");
  assert.equal(stateAt(5, true).branch, "check_order");
  assert.equal(stateAt(5, false).branch, "search_docs");
});

test("3 collections x n_results 3 = 9 chunks", () => {
  assert.equal(CHUNKS_MERGED, 9);
  assert.equal(stateAt(1, true).chunks, 0);
  assert.equal(stateAt(2, true).chunks, 9);
});

test("order_id is saved at step 4 and tool calls are counted", () => {
  assert.equal(stateAt(3, true).orderId, null);
  assert.equal(stateAt(3, true).toolCalls, 1);
  assert.equal(stateAt(4, true).orderId, "4821");
  assert.equal(stateAt(5, true).toolCalls, 2);
  assert.equal(stateAt(5, false).toolCalls, 1);
  assert.equal(stateAt(5, false).orderId, null);
});

test("steps 6 and 7 route to escalate and search_docs", () => {
  assert.equal(stateAt(6, true).branch, "escalate");
  assert.equal(stateAt(7, true).branch, "search_docs");
});

test("chips exist for every step and both switch values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = capstoneSetupRoutingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch at the follow-up step", () => {
  const kept = capstoneSetupRoutingChips(5, true);
  const cleared = capstoneSetupRoutingChips(5, false);
  assert.equal(kept[0]?.value, "check_order");
  assert.equal(kept[1]?.value, "4821");
  assert.equal(kept[2]?.value, "2");
  assert.equal(cleared[0]?.value, "search_docs");
  assert.equal(cleared[1]?.value, "empty");
  assert.equal(cleared[2]?.value, "1");
  assert.equal(capstoneSetupRoutingChips(2, undefined)[3]?.value, "9");
});

test("the def has the right id, 5 to 8 steps, short bodies and Bangla in every text", () => {
  assert.equal(DEF.id, "capstone-setup-routing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
