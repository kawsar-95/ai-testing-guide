import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-disaster-recovery.ts";
import { disasterRecoveryChips } from "../lib/visuals/disaster-recovery-chips.ts";
import {
  BACKUP_INTERVAL_MIN,
  barWidth,
  costRank,
  fmtMinutes,
  meetsRpo,
  meetsRto,
  rpoMin,
  rtoMin,
  STRATEGY_IDS,
  strategyFromLive,
  targetsMet,
} from "../lib/visuals/disaster-recovery.ts";

test("the aha: RPO follows the backup interval, RTO falls only with warmer strategies", () => {
  assert.equal(BACKUP_INTERVAL_MIN, 240);
  assert.equal(rpoMin("backup-restore"), BACKUP_INTERVAL_MIN);
  const rtos = STRATEGY_IDS.map((s) => rtoMin(s));
  for (let i = 1; i < rtos.length; i++) assert.ok(rtos[i]! < rtos[i - 1]!);
});

test("cost rank runs 1 to 4 in the order of the page's table", () => {
  assert.deepEqual(STRATEGY_IDS.map((s) => costRank(s)), [1, 2, 3, 4]);
});

test("the page's example targets: 4 h backups fail RPO 15 min, only warm standby and active/active meet both", () => {
  assert.equal(meetsRpo("backup-restore"), false);
  assert.equal(meetsRto("backup-restore"), false);
  assert.equal(targetsMet("backup-restore"), 0);
  assert.equal(targetsMet("pilot-light"), 1);
  assert.equal(targetsMet("warm-standby"), 2);
  assert.equal(targetsMet("active-active"), 2);
});

test("minutes are formatted and bar widths grow with time", () => {
  assert.equal(fmtMinutes(480), "8 h");
  assert.equal(fmtMinutes(30), "30 min");
  assert.equal(fmtMinutes(1), "1 min");
  assert.ok(barWidth(480) > barWidth(120) && barWidth(120) > barWidth(30) && barWidth(30) > barWidth(1));
  assert.ok(barWidth(1) >= 3);
});

test("a live value outside 0 to 3 falls back to a valid strategy", () => {
  assert.equal(strategyFromLive(undefined), "backup-restore");
  assert.equal(strategyFromLive(2), "warm-standby");
  assert.equal(strategyFromLive(9), "active-active");
  assert.equal(strategyFromLive("x"), "backup-restore");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "disaster-recovery");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn items point at steps that exist", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist on every step for every live value, with 2 to 4 chips", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = disasterRecoveryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the strategy control", () => {
  assert.equal(disasterRecoveryChips(2, 0)[0]?.value, "4 h");
  assert.equal(disasterRecoveryChips(2, 0)[1]?.value, "8 h");
  assert.equal(disasterRecoveryChips(2, 3)[0]?.value, "1 min");
  assert.equal(disasterRecoveryChips(2, 3)[1]?.value, "1 min");
  assert.equal(disasterRecoveryChips(3, 1)[2]?.value, "2 / 4");
  assert.equal(disasterRecoveryChips(4, 2)[2]?.value, "2 / 2");
  assert.equal(disasterRecoveryChips(4, undefined)[2]?.value, "0 / 2");
});
