import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-netflix-open-connect.ts";
import { netflixOpenConnectChips } from "../lib/visuals/netflix-open-connect-chips.ts";
import {
  DISTANCE_MS,
  LADDER,
  levelFor,
  nearestDown,
  parseLive,
  pickOca,
  pickedAt,
  servingAt,
  healthyCount,
} from "../lib/visuals/netflix-open-connect.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("steering picks the healthy OCA with the lowest distance", () => {
  assert.equal(pickOca(false), "a");
  assert.equal(pickOca(true), "b");
  assert.ok(DISTANCE_MS.a < DISTANCE_MS.b);
});

test("the aha: the nearest OCA sends the video, and when it fails the next one does", () => {
  assert.equal(servingAt(5, false), "a");
  assert.equal(servingAt(6, false), null);
  assert.equal(servingAt(7, false), "b");
  assert.equal(servingAt(2, false), null);
  assert.equal(pickedAt(3, false), "a");
  assert.equal(pickedAt(7, false), "b");
  assert.equal(healthyCount(5, false), 2);
  assert.equal(healthyCount(6, false), 1);
});

test("a switch set earlier sends the video from OCA B at step 5", () => {
  assert.equal(nearestDown(0, true), true);
  assert.equal(nearestDown(5, false), false);
  assert.equal(pickedAt(3, true), "b");
  assert.equal(servingAt(5, true), "b");
});

test("the bitrate is the highest rung not above the bandwidth", () => {
  assert.deepEqual([...LADDER], [0.3, 1, 3, 5, 8]);
  assert.equal(levelFor(1), 1);
  assert.equal(levelFor(2), 1);
  assert.equal(levelFor(6), 5);
  assert.equal(levelFor(8), 8);
  assert.equal(levelFor(25), 8);
  assert.equal(levelFor(0.1), 0.3);
});

test("parseLive gives safe defaults and clamps the slider", () => {
  assert.deepEqual(parseLive(undefined), { bandwidth: 6, down: false });
  assert.deepEqual(parseLive({ bandwidth: 99, down: true }), { bandwidth: 25, down: true });
  assert.deepEqual(parseLive({ bandwidth: -3 }), { bandwidth: 1, down: false });
  assert.deepEqual(parseLive("x"), { bandwidth: 6, down: false });
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "netflix-open-connect");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, BANGLA);
  }
});

test("chips exist for every step and every live value", () => {
  const lives: unknown[] = [undefined, { bandwidth: 1, down: false }, { bandwidth: 6, down: true }, { bandwidth: 25, down: false }];
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of lives) {
      const chips = netflixOpenConnectChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) {
        assert.ok(c.label.en && c.value);
        assert.match(c.label.bn, BANGLA);
      }
    }
  }
});

test("chip values follow the slider and the switch", () => {
  assert.equal(netflixOpenConnectChips(0, undefined)[0]?.value, "2 / 2");
  assert.equal(netflixOpenConnectChips(0, undefined)[1]?.value, "5 Mbps");
  assert.equal(netflixOpenConnectChips(0, { bandwidth: 2, down: false })[1]?.value, "1 Mbps");
  assert.equal(netflixOpenConnectChips(0, { bandwidth: 2, down: true })[0]?.value, "1 / 2");
  const play = netflixOpenConnectChips(5, undefined);
  assert.equal(play[2]?.value, "10 ms");
  assert.equal(play[3]?.value, "OCA A");
  const stall = netflixOpenConnectChips(6, undefined);
  assert.equal(stall[0]?.value, "1 / 2");
  assert.equal(stall[3]?.value, "—");
  const next = netflixOpenConnectChips(7, undefined);
  assert.equal(next[2]?.value, "30 ms");
  assert.equal(next[3]?.value, "OCA B");
});
