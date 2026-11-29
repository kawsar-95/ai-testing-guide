import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-airbnb-last-room.ts";
import { airbnbLastRoomChips } from "../lib/visuals/airbnb-last-room-chips.ts";
import { WRITES_PER_SECOND, effectiveTx, isDoubleSale, phaseAt, sellLimit, stateAt, stateOf } from "../lib/visuals/airbnb-last-room.ts";

test("the aha: no transaction gives -1 and 2 bookings, one transaction gives 0 and 1", () => {
  const off = stateOf(phaseAt(3, false));
  const on = stateOf(phaseAt(6, true));
  assert.equal(off.roomsLeft, -1);
  assert.equal(off.bookings, 2);
  assert.equal(isDoubleSale(off), true);
  assert.equal(on.roomsLeft, 0);
  assert.equal(on.bookings, 1);
  assert.equal(on.b, "soldout");
  assert.equal(isDoubleSale(on), false);
});

test("the switch wins over the step, the step decides before a click", () => {
  assert.equal(effectiveTx(0, undefined), false);
  assert.equal(effectiveTx(4, undefined), true);
  assert.equal(effectiveTx(6, false), false);
  assert.equal(effectiveTx(1, true), true);
});

test("both users read count 1 without a transaction, B waits with one", () => {
  assert.equal(stateOf(phaseAt(2, false)).a, "read");
  assert.equal(stateOf(phaseAt(2, false)).b, "read");
  assert.equal(stateOf(phaseAt(2, true)).b, "waits");
});

test("the page's 17 writes a second and the overbooking sum", () => {
  assert.equal(WRITES_PER_SECOND, 17);
  assert.equal(sellLimit(100, 5), 105);
  assert.equal(sellLimit(100, 10), 110);
});

test("the first steps never double sell", () => {
  for (const tx of [false, true]) for (let s = 0; s <= 1; s++) assert.equal(isDoubleSale(stateAt(s, tx)), false);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = airbnbLastRoomChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the switch", () => {
  assert.equal(airbnbLastRoomChips(3, false)[0]?.value, "-1");
  assert.equal(airbnbLastRoomChips(3, false)[1]?.value, "2");
  assert.equal(airbnbLastRoomChips(3, true)[0]?.value, "0");
  assert.equal(airbnbLastRoomChips(6, undefined)[0]?.value, "0");
  assert.equal(airbnbLastRoomChips(6, true)[1]?.value, "1");
  assert.equal(airbnbLastRoomChips(0, undefined)[2]?.value, "≈ 17");
  assert.equal(airbnbLastRoomChips(7, undefined)[3]?.value, "110 / 100");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "airbnb-last-room");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
