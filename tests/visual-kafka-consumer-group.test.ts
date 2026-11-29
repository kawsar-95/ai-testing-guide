import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-kafka-consumer-group.ts";
import { kafkaConsumerGroupChips } from "../lib/visuals/kafka-consumer-group-chips.ts";
import {
  PARTITIONS,
  REPLICATION_FACTOR,
  SESSION_TIMEOUT_S,
  assign,
  busyConsumers,
  clampConsumers,
  idleConsumers,
  leadersAt,
  leadersUp,
  maxPerConsumer,
} from "../lib/visuals/kafka-consumer-group.ts";

test("the page's numbers: 3 partitions, 3 copies, 9 second timeout", () => {
  assert.equal(PARTITIONS, 3);
  assert.equal(REPLICATION_FACTOR, 3);
  assert.equal(SESSION_TIMEOUT_S, 9);
});

test("the aha: speed stops growing at 3 consumers and the 4th is idle", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(busyConsumers), [1, 2, 3, 3, 3, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(idleConsumers), [0, 0, 0, 1, 2, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(maxPerConsumer), [3, 2, 1, 1, 1, 1]);
});

test("every partition has exactly one consumer in a group", () => {
  for (let c = 1; c <= 6; c++) {
    const owners = assign(c);
    assert.equal(owners.length, c);
    assert.deepEqual(owners.flat().sort(), [0, 1, 2]);
    assert.equal(Math.max(...owners.map((o) => o.length)), maxPerConsumer(c));
    assert.equal(owners.filter((o) => o.length === 0).length, idleConsumers(c));
  }
  assert.deepEqual(assign(2), [[0, 2], [1]]);
});

test("clampConsumers keeps the slider in 1..6", () => {
  assert.equal(clampConsumers(0), 1);
  assert.equal(clampConsumers(99), 6);
  assert.equal(clampConsumers(undefined), 2);
});

test("a broker dies: P1 has no leader, then broker 1 takes it", () => {
  assert.deepEqual(leadersAt(5), [0, 1, 2]);
  assert.deepEqual(leadersAt(6), [0, null, 2]);
  assert.deepEqual(leadersAt(7), [0, 0, 2]);
  assert.equal(leadersUp(6), 2);
  assert.equal(leadersUp(7), 3);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4, 5, 6]) {
      const chips = kafkaConsumerGroupChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const ch of chips) assert.ok(ch.label.en && ch.label.bn && ch.value);
    }
  }
});

test("chips follow the slider in the group steps", () => {
  const four = kafkaConsumerGroupChips(5, 4);
  assert.equal(four[0]?.value, "4");
  assert.equal(four[1]?.value, "1");
  assert.equal(four[2]?.value, "1");
  assert.equal(four[3]?.value, "×3");
  assert.equal(kafkaConsumerGroupChips(4, 1)[1]?.value, "3");
  assert.equal(kafkaConsumerGroupChips(6, 4)[0]?.value, "2 / 3");
  assert.equal(kafkaConsumerGroupChips(7, 4)[0]?.value, "3 / 3");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "kafka-consumer-group");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const ch of s.changed ?? []) assert.ok(ch.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const ch of s.changed ?? []) assert.ok(bangla.test(ch.text.bn));
  }
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
});
