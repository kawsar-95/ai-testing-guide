import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-mcp.ts";
import { mcpChips } from "../lib/visuals/mcp-chips.ts";
import { MAX_SERVERS, MIN_SERVERS, SERVERS, TOOLS_PER_SERVER, clampServers, clientsFor, clientsShown, roundTrips, toolsVisible } from "../lib/visuals/mcp.ts";

test("the page's picture has three servers: files (stdio), GitHub and database (HTTP)", () => {
  assert.deepEqual(SERVERS.map((s) => s.id), ["files", "github", "database"]);
  assert.deepEqual(SERVERS.map((s) => s.transport), ["stdio", "HTTP", "HTTP"]);
  assert.equal(MIN_SERVERS, 1);
  assert.equal(MAX_SERVERS, 3);
});

test("the aha: one client for each server, and tools are the sum over servers", () => {
  for (let n = 1; n <= 3; n++) {
    assert.equal(clientsFor(n), n);
    assert.equal(toolsVisible(7, n), n * TOOLS_PER_SERVER);
  }
  assert.equal(toolsVisible(7, 3), 12);
});

test("clients and tools appear at their steps", () => {
  assert.equal(clientsShown(0, 3), 0);
  assert.equal(clientsShown(1, 3), 3);
  assert.equal(toolsVisible(1, 3), 0);
  assert.equal(toolsVisible(2, 3), 12);
});

test("round trips: one tools/list for each client, then one tools/call", () => {
  assert.equal(roundTrips(1, 3), 0);
  assert.equal(roundTrips(2, 3), 3);
  assert.equal(roundTrips(5, 3), 3);
  assert.equal(roundTrips(6, 3), 4);
  assert.equal(roundTrips(6, 1), 2);
});

test("clampServers keeps the slider in 1 to 3", () => {
  assert.equal(clampServers(0), 1);
  assert.equal(clampServers(9), 3);
  assert.equal(clampServers("x"), 3);
});

test("the MCP def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "mcp");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok(s.title.en.split(/\s+/).length <= 5);
  }
});

test("learn steps are in range", () => {
  assert.ok(DEF.learn && DEF.learn.length >= 3 && DEF.learn.length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3]) {
      const chips = mcpChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(mcpChips(7, 1)[0]?.value, "1");
  assert.equal(mcpChips(7, 1)[2]?.value, "4");
  assert.equal(mcpChips(7, 3)[1]?.value, "3");
  assert.equal(mcpChips(7, 3)[2]?.value, "12");
  assert.equal(mcpChips(0, undefined)[0]?.value, "3");
  assert.equal(mcpChips(0, 2)[1]?.value, "0");
});
