import { test } from "node:test";
import assert from "node:assert/strict";
import { buildInventory } from "../scripts/ultralearning-inventory.mjs";
import { TOPICS } from "../lib/ultralearning/topics.ts";
import { CORE_PAGES } from "../lib/ultralearning/core.ts";
import { CONTENT_PAGES } from "../lib/reading-state.ts";

// The page-level inventory lists every content page once, with the tier of its topic and its role on the
// 80/20 path. These tests check the generator, not the checked-in file: run
// `node scripts/ultralearning-inventory.mjs --check` to see if the file is current. The reading times follow
// the text of the pages, so a content edit can make the file stale without any test failing.

const doc = buildInventory();
const spec = CORE_PAGES as unknown as Record<string, { all?: boolean; core?: { slug: string }[] }>;

/** The table rows of one topic: the lines between its `###` heading and the next heading. */
function rowsOf(id: string): string[] {
  const start = doc.indexOf(`### ${id}: `);
  assert.ok(start >= 0, `no heading for ${id}`);
  const rest = doc.slice(start + 4);
  const end = rest.search(/\n##/);
  const block = end === -1 ? rest : rest.slice(0, end);
  return block.split("\n").filter((l) => /^\| \d+ \| \[/.test(l));
}
const role = (row: string) => row.split("|").at(-2)!.trim();

test("every topic has a heading, once", () => {
  for (const t of TOPICS) assert.equal(doc.split(`### ${t.id}: `).length - 1, 1, `${t.id} is not listed exactly once`);
});

test("every content page is listed once, in module order", () => {
  let total = 0;
  for (const t of TOPICS) {
    const rows = rowsOf(t.id);
    const pages = CONTENT_PAGES.filter((p) => p.dir === t.id);
    assert.equal(rows.length, pages.length, `${t.id}: ${rows.length} rows for ${pages.length} pages`);
    assert.deepEqual(
      rows.map((r) => /\]\((.*?)\)/.exec(r)![1]),
      pages.map((p) => p.href),
      `${t.id}: page order`,
    );
    total += rows.length;
  }
  assert.equal(total, CONTENT_PAGES.length);
  assert.match(doc, new RegExp(`${TOPICS.length} topics, ${CONTENT_PAGES.length} pages`));
});

test("the path column matches CORE_PAGES: core and put off in Tier 1 and 2, empty in Tier 3 and 4", () => {
  for (const t of TOPICS) {
    const rows = rowsOf(t.id);
    if (t.tier <= 2) {
      const s = spec[t.id];
      const expected = s.all ? rows.length : s.core!.length;
      assert.equal(rows.filter((r) => role(r) === "core").length, expected, `${t.id}: core rows`);
      assert.equal(rows.filter((r) => role(r) === "put off").length, rows.length - expected, `${t.id}: put-off rows`);
    } else {
      assert.ok(rows.every((r) => role(r) === ""), `${t.id}: a Tier ${t.tier} page has a role`);
    }
  }
});

test("a page without an MDX file is marked as code, not given a made-up time", () => {
  const linux = rowsOf("linux");
  assert.ok(linux.length > 0);
  assert.ok(linux.every((r) => r.includes("| code |")), "every Linux stage is code");
  for (const t of TOPICS.filter((x) => x.id !== "linux")) {
    assert.ok(rowsOf(t.id).every((r) => / \d+ min /.test(r)), `${t.id}: a page has no reading time`);
  }
});

test("the core count in the totals table is the sum of CORE_PAGES", () => {
  const expected = TOPICS.filter((t) => t.tier <= 2).reduce((n, t) => {
    const s = spec[t.id];
    return n + (s.all ? CONTENT_PAGES.filter((p) => p.dir === t.id).length : s.core!.length);
  }, 0);
  const coreRows = TOPICS.flatMap((t) => rowsOf(t.id)).filter((r) => role(r) === "core").length;
  assert.equal(coreRows, expected);
  let fromTable = 0;
  for (const tier of [1, 2, 3, 4]) {
    const row = new RegExp(`\\| ${tier}: [A-Za-z]+ \\| \\d+ \\| \\d+ \\| [\\d.]+ h \\| (\\d+|none) \\|`).exec(doc);
    assert.ok(row, `no totals row for Tier ${tier}`);
    fromTable += row[1] === "none" ? 0 : Number(row[1]);
  }
  assert.equal(fromTable, expected);
});
