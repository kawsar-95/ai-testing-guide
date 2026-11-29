import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-slack-fanout-herd.ts";
import { slackFanoutHerdChips } from "../lib/visuals/slack-fanout-herd-chips.ts";
import {
  DB_WRITES,
  HERD_CLIENTS,
  MAX_DOTS,
  MEMBERS_MAX,
  MEMBERS_MIN,
  TYPING_DB_WRITES,
  barFraction,
  dbWritesAt,
  dotsShown,
  parseLive,
  pushes,
  pushesAt,
  reconnectRate,
} from "../lib/visuals/slack-fanout-herd.ts";

test("pushes grow with the members but the database write stays 1", () => {
  assert.equal(pushes(50), 49);
  assert.equal(pushes(MEMBERS_MIN), 1);
  assert.equal(pushes(MEMBERS_MAX), 199);
  assert.equal(DB_WRITES, 1);
  assert.equal(TYPING_DB_WRITES, 0);
});

test("the database write happens at step 1 and typing adds none", () => {
  assert.equal(dbWritesAt(0), 0);
  for (let s = 1; s <= 6; s++) assert.equal(dbWritesAt(s), 1);
  assert.equal(pushesAt(2, 50), 0);
  assert.equal(pushesAt(3, 50), 49);
});

test("the herd: 10000 per second without jitter, 167 per second with 60 s of jitter", () => {
  assert.equal(HERD_CLIENTS, 10000);
  assert.equal(reconnectRate(false), 10000);
  assert.equal(reconnectRate(true), 167);
  assert.ok(reconnectRate(true) < reconnectRate(false));
  assert.equal(barFraction(reconnectRate(false)), 1);
  assert.ok(barFraction(reconnectRate(true)) < 0.02);
});

test("the stage draws at most 7 sockets and clamps bad control values", () => {
  assert.equal(dotsShown(2), 1);
  assert.equal(dotsShown(200), MAX_DOTS);
  assert.deepEqual(parseLive(undefined), { members: 50, jitter: false });
  assert.deepEqual(parseLive({ members: 9999, jitter: true }), { members: 200, jitter: true });
  assert.deepEqual(parseLive({ members: 1, jitter: "x" }), { members: 2, jitter: false });
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "slack-fanout-herd");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every learn item points at a real step", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const bangla = /[\u0980-\u09FF]/;
  const all = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) all.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) all.push(l.text);
  for (const t of all) assert.ok(t.en && bangla.test(t.bn), t.en);
});

test("chips exist for every step and every live value", () => {
  const lives = [undefined, { members: 2, jitter: false }, { members: 200, jitter: true }];
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of lives) {
      const chips = slackFanoutHerdChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider and the jitter switch", () => {
  const pushChip = (s: number, live: unknown) => slackFanoutHerdChips(s, live).find((c) => c.label.en === "Pushes")?.value;
  assert.equal(pushChip(3, { members: 50, jitter: false }), "49");
  assert.equal(pushChip(3, { members: 200, jitter: false }), "199");
  assert.equal(pushChip(2, undefined), undefined);
  const writes = (live: unknown) => slackFanoutHerdChips(4, live).find((c) => c.label.en === "DB writes")?.value;
  assert.equal(writes({ members: 200, jitter: false }), "1");
  const rate = (live: unknown) => slackFanoutHerdChips(6, live).find((c) => c.label.en === "Reconnects")?.value;
  assert.equal(rate({ members: 50, jitter: false }), "10000 / s");
  assert.equal(rate({ members: 50, jitter: true }), "167 / s");
});
