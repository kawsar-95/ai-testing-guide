import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-long-polling-ws-sse.ts";
import { longPollingWsSseChips } from "../lib/visuals/long-polling-ws-sse-chips.ts";
import {
  CLIENTS_EXAMPLE,
  DEFAULT_EVENTS,
  JITTER,
  MAX_EVENTS,
  MIN_EVENTS,
  RETRY_MAX_S,
  activeMode,
  direction,
  eventsFrom,
  lpRequests,
  sseRequests,
  started,
  wsRequests,
} from "../lib/visuals/long-polling-ws-sse.ts";

const BN = /[\u0980-\u09FF]/;

test("the aha: long polling needs events + 1 requests, SSE and WebSocket keep one", () => {
  assert.equal(lpRequests(5, 5), 6);
  assert.equal(lpRequests(5, 10), 11);
  assert.equal(wsRequests(5), 1);
  assert.equal(sseRequests(2), 1);
  assert.ok(lpRequests(5, DEFAULT_EVENTS) > wsRequests(5));
});

test("a held request is one request before the first event", () => {
  assert.equal(lpRequests(0, 7), 1);
});

test("reconnects add one request for SSE and for the WebSocket", () => {
  assert.equal(sseRequests(3), 2);
  assert.equal(wsRequests(6), 2);
  assert.equal(sseRequests(0), 0);
  assert.equal(wsRequests(3), 0);
});

test("the active mode follows the steps, and directions match the page", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(activeMode), ["lp", "lp", "sse", "sse", "ws", "ws", "ws"]);
  assert.equal(direction("sse"), "server-to-client");
  assert.equal(direction("ws"), "both");
  assert.equal(started("ws", 3), false);
  assert.equal(started("ws", 4), true);
});

test("the slider value is clamped and an unknown live value means the default", () => {
  assert.equal(eventsFrom(undefined), DEFAULT_EVENTS);
  assert.equal(eventsFrom(0), MIN_EVENTS);
  assert.equal(eventsFrom(99), MAX_EVENTS);
  assert.equal(eventsFrom(4), 4);
});

test("the reconnect numbers: delays fall inside 0 to 5 s", () => {
  assert.equal(RETRY_MAX_S, 5);
  assert.equal(CLIENTS_EXAMPLE, 10000);
  assert.ok(JITTER.every((f) => f >= 0 && f <= 1));
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let n = MIN_EVENTS; n <= MAX_EVENTS; n++) {
      const chips = longPollingWsSseChips(s, n);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(longPollingWsSseChips(s, undefined).length >= 2);
  }
  assert.equal(longPollingWsSseChips(5, 5)[0]?.value, "6");
  assert.equal(longPollingWsSseChips(5, 10)[0]?.value, "11");
  assert.equal(longPollingWsSseChips(5, 5)[2]?.value, "1");
  assert.equal(longPollingWsSseChips(0, undefined)[0]?.value, "1");
  assert.equal(longPollingWsSseChips(6, 5).length, 4);
  assert.equal(longPollingWsSseChips(6, 5)[3]?.value, "10000");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "long-polling-ws-sse");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BN.test(t.bn), t.en);
});
