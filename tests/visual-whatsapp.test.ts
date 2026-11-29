import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-whatsapp.ts";
import { whatsappChips } from "../lib/visuals/whatsapp-chips.ts";
import { DEAD_S, KEEP_DAYS, PING_S, delivered, eventAt, lineClosed, pushUsed, silenceS, ticks, waitDays } from "../lib/visuals/whatsapp.ts";

test("the page's numbers: ping 30 s, dead at 60 s, keep 30 days", () => {
  assert.equal(PING_S, 30);
  assert.equal(DEAD_S, 60);
  assert.equal(KEEP_DAYS, 30);
  assert.ok(DEAD_S >= 2 * PING_S);
});

test("the aha: A sees the sent tick before B is reached", () => {
  assert.equal(ticks(0, true), 0);
  assert.equal(ticks(1, true), 1);
  assert.equal(delivered(1, true), false);
  assert.equal(eventAt(1), "send");
});

test("online B: 1 tick sent, 2 delivered, 3 read", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((s) => ticks(s, true)), [0, 1, 1, 1, 2, 3, 3]);
});

test("offline B: ticks stay at 1, a push is used and the message waits up to 30 days", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((s) => ticks(s, false)), [0, 1, 1, 1, 1, 1, 1]);
  assert.equal(pushUsed(4, false), true);
  assert.equal(pushUsed(3, false), false);
  assert.equal(pushUsed(4, true), false);
  assert.equal(waitDays(false), 30);
  assert.equal(waitDays(true), 0);
});

test("the line closes after 60 s of silence on the last step only", () => {
  assert.equal(lineClosed(5), false);
  assert.equal(lineClosed(6), true);
  assert.equal(silenceS(6), 60);
  assert.equal(silenceS(2), 0);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = whatsappChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(whatsappChips(5, true)[0]?.value, "3 / 3");
  assert.equal(whatsappChips(5, undefined)[0]?.value, "3 / 3");
  assert.equal(whatsappChips(5, false)[0]?.value, "1 / 3");
  assert.equal(whatsappChips(0, true)[0]?.value, "0 / 3");
  assert.equal(whatsappChips(5, true)[1]?.value, "0 d");
  assert.equal(whatsappChips(5, false)[1]?.value, "≤ 30 d");
  assert.equal(whatsappChips(0, true)[2]?.value, "30 s / 60 s");
});

test("the WhatsApp def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "whatsapp");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are at most 40 words and changed notes at most 8", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
