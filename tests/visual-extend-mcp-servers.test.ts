import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-extend-mcp-servers.ts";
import { extendMcpServersChips } from "../lib/visuals/extend-mcp-servers-chips.ts";
import {
  DEFAULT_SERVERS,
  MAX_OUTPUT_TOKENS,
  MAX_SERVERS,
  TOKENS_PER_TOOL,
  TOOLS,
  WARN_TOKENS,
  allDefinitionTokens,
  connectedCount,
  contextTokens,
  fmt,
  loadedTokens,
  loadedTools,
  percentOfWindow,
  serverCap,
  toolsExposed,
} from "../lib/visuals/extend-mcp-servers.ts";

test("the page's numbers: DBHub has 2 default tools, output warning at 10,000, maximum 25,000", () => {
  assert.equal(TOOLS.db, 2);
  assert.equal(WARN_TOKENS, 10000);
  assert.equal(MAX_OUTPUT_TOKENS, 25000);
});

test("the slider sets the servers, but steps 0 and 1 show only Jira", () => {
  for (let live = 0; live <= MAX_SERVERS; live++) {
    assert.equal(connectedCount(3, live), live);
    assert.equal(connectedCount(0, live), Math.min(live, 1));
  }
  assert.equal(serverCap(1), 1);
  assert.equal(serverCap(2), MAX_SERVERS);
  assert.equal(connectedCount(3, undefined), DEFAULT_SERVERS);
});

test("tools exposed grow with each server", () => {
  let last = -1;
  for (let live = 0; live <= MAX_SERVERS; live++) {
    const t = toolsExposed(3, live);
    assert.ok(t > last);
    last = t;
  }
  assert.equal(toolsExposed(3, MAX_SERVERS), Object.values(TOOLS).reduce((a, b) => a + b, 0));
});

test("the aha: tool search loads 2 definitions while loading all would cost far more", () => {
  assert.equal(loadedTools(7, MAX_SERVERS), 2);
  assert.equal(loadedTokens(7, MAX_SERVERS), 2 * TOKENS_PER_TOOL);
  assert.equal(allDefinitionTokens(7, MAX_SERVERS), 32 * TOKENS_PER_TOOL);
  assert.ok(loadedTokens(7, MAX_SERVERS) * 10 < allDefinitionTokens(7, MAX_SERVERS));
  assert.equal(loadedTokens(3, MAX_SERVERS), 0);
});

test("loaded definitions and results grow at steps 4 and 5 and need their server", () => {
  assert.equal(loadedTools(4, 2), 1);
  assert.equal(loadedTools(5, 2), 2);
  assert.equal(loadedTools(5, 1), 1);
  assert.equal(loadedTools(5, 0), 0);
  assert.equal(contextTokens(3, 2), 0);
  assert.ok(contextTokens(4, 2) < contextTokens(5, 2));
  assert.equal(contextTokens(5, 0), 0);
  assert.equal(percentOfWindow(9600), "4.8%");
  assert.equal(fmt(9600), "9,600");
});

test("the chips follow the step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4]) {
      const chips = extendMcpServersChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(extendMcpServersChips(3, 4)[0]?.value, "4");
  assert.equal(extendMcpServersChips(3, 4)[1]?.value, "32");
  assert.equal(extendMcpServersChips(3, 4)[3]?.value, "9,600 tok");
  assert.equal(extendMcpServersChips(7, 4)[2]?.value, "600 tok");
  assert.equal(extendMcpServersChips(3, 0)[0]?.value, "0");
  assert.equal(extendMcpServersChips(3, undefined)[0]?.value, "2");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "extend-mcp-servers");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of learn) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
