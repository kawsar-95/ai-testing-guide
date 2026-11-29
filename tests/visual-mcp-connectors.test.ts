import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-mcp-connectors.ts";
import { mcpConnectorsChips } from "../lib/visuals/mcp-connectors-chips.ts";
import { ROWS_DELETED, SERVERS, canWrite, clientsAt, connectedCount, rowsDeleted, toAccess, toolsListed } from "../lib/visuals/mcp-connectors.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("transports follow the page: local is stdio, remote is Streamable HTTP", () => {
  assert.deepEqual(SERVERS.map((s) => [s.id, s.transport, s.remote]), [
    ["playwright", "stdio", false],
    ["tracker", "Streamable HTTP", true],
    ["database", "stdio", false],
  ]);
});

test("the aha: each server adds exactly one client", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(clientsAt), [0, 1, 2, 3, 3, 3, 3]);
  for (let s = 0; s <= 6; s++) assert.equal(clientsAt(s), connectedCount(s));
});

test("tools are listed only from step 4, and sum the three servers", () => {
  assert.equal(toolsListed(3), 0);
  assert.equal(toolsListed(4), 13);
  assert.equal(toolsListed(6), SERVERS.reduce((n, s) => n + s.tools, 0));
});

test("access decides the delete: read-only removes 0 rows, full rights removes the example rows", () => {
  assert.equal(canWrite("read-only"), false);
  assert.equal(canWrite("full"), true);
  assert.equal(rowsDeleted(6, "read-only"), 0);
  assert.equal(rowsDeleted(6, "full"), ROWS_DELETED);
  assert.equal(rowsDeleted(5, "full"), 0);
  assert.equal(toAccess(undefined), "read-only");
  assert.equal(toAccess("full"), "full");
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "read-only", "full"]) {
      const chips = mcpConnectorsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips show the clients, the tools, and the database user", () => {
  assert.equal(mcpConnectorsChips(0, undefined)[0]?.value, "0 / 3");
  assert.equal(mcpConnectorsChips(3, undefined)[0]?.value, "3 / 3");
  assert.equal(mcpConnectorsChips(4, undefined)[1]?.value, "13");
  assert.equal(mcpConnectorsChips(4, "read-only")[2]?.value, "read-only");
  assert.equal(mcpConnectorsChips(4, "full")[2]?.value, "read + write");
});

test("the rows-deleted chip follows the switch on the last step", () => {
  assert.equal(mcpConnectorsChips(6, "read-only")[3]?.value, "0");
  assert.equal(mcpConnectorsChips(6, "full")[3]?.value, `${ROWS_DELETED}`);
  assert.equal(mcpConnectorsChips(5, "full").length, 3);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "mcp-connectors");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.bn);
});
