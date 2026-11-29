import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-event-sourcing.ts";
import { eventSourcingChips } from "../lib/visuals/event-sourcing-chips.ts";
import {
  clash,
  heldSeats,
  lastSnapshotPos,
  normaliseN,
  replayCount,
  shortStream,
  skippedCount,
  snapshotCount,
  storedCount,
  TOTAL_EVENTS,
  worstReplay,
} from "../lib/visuals/event-sourcing.ts";

test("the aha: a snapshot every 100 events cuts the replay from 1070 to 70", () => {
  assert.equal(TOTAL_EVENTS, 1070);
  assert.equal(replayCount(4, 100), 1070);
  assert.equal(replayCount(6, 100), 70);
  assert.equal(skippedCount(6, 100), 1000);
  assert.equal(snapshotCount(100), 10);
});

test("with snapshots off the whole stream is replayed", () => {
  assert.equal(snapshotCount(0), 0);
  assert.equal(lastSnapshotPos(0), 0);
  assert.equal(replayCount(6, 0), TOTAL_EVENTS);
  assert.equal(skippedCount(6, 0), 0);
});

test("a replay after a snapshot is always shorter than N, and the stream is never touched", () => {
  for (let n = 10; n <= 200; n += 10) {
    assert.ok(replayCount(6, n) <= worstReplay(n));
    assert.equal(lastSnapshotPos(n) + replayCount(6, n), TOTAL_EVENTS);
  }
});

test("the short stream grows by append and a compensating event keeps the old ones", () => {
  assert.deepEqual(shortStream(0), ["row"]);
  assert.equal(shortStream(1).length, 3);
  assert.deepEqual(shortStream(3), ["reserved", "reserved", "reserved", "canceled"]);
  assert.equal(storedCount(3), 4);
  assert.equal(heldSeats(2), 3);
  assert.equal(heldSeats(3), 2);
});

test("two handlers clash: one append is accepted, one rejected", () => {
  const c = clash();
  assert.equal(c.acceptedTo, c.readAt + 1);
  assert.equal(c.rejected, 1);
  assert.equal(storedCount(7), TOTAL_EVENTS + 1);
});

test("normaliseN accepts slider values and falls back to the default", () => {
  assert.equal(normaliseN(undefined), 100);
  assert.equal(normaliseN(0), 0);
  assert.equal(normaliseN(200), 200);
  assert.equal(normaliseN(999), 200);
  assert.equal(normaliseN(-5), 0);
});

test("the chips exist on every step for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 10, 50, 100, 150, 200]) {
      const chips = eventSourcingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  const replay = (live: number) => eventSourcingChips(6, live).find((c) => c.label.en === "Events to replay")?.value;
  const snaps = (live: number) => eventSourcingChips(6, live).find((c) => c.label.en === "Snapshots")?.value;
  assert.equal(replay(0), "1070");
  assert.equal(replay(100), "70");
  assert.equal(replay(200), "70");
  assert.equal(replay(50), "20");
  assert.equal(snaps(0), "0");
  assert.equal(snaps(100), "10");
  assert.equal(eventSourcingChips(4, 100).find((c) => c.label.en === "Events to replay")?.value, "1070");
  assert.equal(eventSourcingChips(7, 100).length, 4);
});

test("the def has 5 to 8 steps, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "event-sourcing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});
