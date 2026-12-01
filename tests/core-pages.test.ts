import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CORE_PAGES, resolveCoreTopic } from "../lib/ultralearning/core.ts";
import { TOPICS } from "../lib/ultralearning/topics.ts";
import { QUIZZES } from "../lib/ultralearning/quizzes.ts";
import { CONTENT_PAGES } from "../lib/reading-state.ts";
import { getReadingMinutes } from "../lib/reading-time.ts";

// ACCEPTANCE TEST: page-level 80/20 for the testing guide.
// CORE_PAGES has one entry for every Tier 1 and Tier 2 topic, and no other entry. `all: true` means every
// page of the module is core. A large module lists the pages to read first and says what to put off.

const ROOT = fileURLToPath(new URL("..", import.meta.url));
type Spec = { rule: string; all?: boolean; core?: { slug: string; why: string }[]; skipNote?: string };
const spec = CORE_PAGES as unknown as Record<string, Spec>;
const essential = TOPICS.filter((t) => t.tier <= 2);
const pagesOf = (dir: string) => CONTENT_PAGES.filter((p) => p.dir === dir).map((p) => p.slug);
const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const subset = Object.entries(spec).filter(([, s]) => !s.all);
const ALL_CORE = ["agentic-qa", "extend", "automate", "harness", "foundations", "getting-started", "configure", "case-study", "ai-agents"];
const SUBSET = ["ai-ml-testing", "ai-engineering", "sdet"];

test("one entry for every Tier 1 and Tier 2 topic, and no other entry", () => {
  assert.deepEqual(Object.keys(spec).sort(), essential.map((t) => t.id as string).sort());
  assert.equal(essential.length, 12);
  assert.deepEqual([...ALL_CORE, ...SUBSET].sort(), Object.keys(spec).sort());
});

test("small modules are core as a whole; the three large ones pick a subset", () => {
  for (const id of ALL_CORE) assert.equal(spec[id].all, true, `${id} should be all core`);
  for (const id of SUBSET) assert.ok(!spec[id].all, `${id} must pick a subset`);
});

test("every core page exists in its module, is unique and keeps the module order", () => {
  for (const [id, s] of subset) {
    const slugs = s.core!.map((c) => c.slug);
    assert.ok(slugs.length >= 3, `${id} has fewer than 3 core pages`);
    assert.equal(new Set(slugs).size, slugs.length, `${id} repeats a page`);
    const order = pagesOf(id);
    for (const slug of slugs) assert.ok(order.includes(slug), `${id}: page ${slug} does not exist`);
    const idx = slugs.map((x) => order.indexOf(x));
    assert.deepEqual([...idx].sort((a, b) => a - b), idx, `${id} core pages are not in module order`);
  }
});

test("each core page carries its own short reason, in short sentences", () => {
  const all = new Set<string>();
  let total = 0;
  for (const [id, s] of subset) {
    for (const c of s.core!) {
      assert.ok(c.why.trim().length >= 20 && c.why.trim().length <= 120, `${id}/${c.slug}: reason length ${c.why.length}`);
      for (const x of sentences(c.why)) assert.ok(words(x) <= 25, `${id}/${c.slug}: a sentence has ${words(x)} words`);
      all.add(c.why.trim().toLowerCase());
      total++;
    }
  }
  assert.equal(all.size, total, "reasons repeat across pages");
});

test("the rule and the skip note are present and in short sentences", () => {
  for (const [id, s] of Object.entries(spec)) {
    assert.ok(s.rule.trim().length >= 30, `${id}.rule is too short`);
    for (const x of sentences(s.rule)) assert.ok(words(x) <= 40, `${id}.rule: a sentence has ${words(x)} words`);
    if (!s.all) {
      assert.ok((s.skipNote ?? "").trim().length >= 40, `${id}.skipNote is too short`);
      for (const x of sentences(s.skipNote!)) assert.ok(words(x) <= 40, `${id}.skipNote: a sentence has ${words(x)} words`);
    }
  }
});

test("the subset modules are selective, but keep the key pages", () => {
  for (const [id, s] of subset) {
    const share = s.core!.length / pagesOf(id).length;
    assert.ok(share <= 0.6, `${id} keeps ${(share * 100).toFixed(0)}% of its pages (want <= 60%)`);
  }
  const ml = spec["ai-ml-testing"].core!.map((c) => c.slug);
  for (const must of ["promptfoo-first-eval", "hallucination-detection", "rag-testing-basics", "red-teaming", "cicd-eval-pipelines"]) {
    assert.ok(ml.includes(must), `${must} must stay core in ai-ml-testing`);
  }
  assert.ok(ml.every((s) => !s.startsWith("advanced-capstone")), "an advanced capstone page is marked core");
});

test("every page that a quiz question cites is core, so the quiz never asks about a page the path leaves out", () => {
  const coreOf = (id: string) => (spec[id]?.all ? pagesOf(id) : (spec[id]?.core ?? []).map((c) => c.slug));
  for (const quiz of QUIZZES) {
    for (const q of quiz.questions) {
      const [, dir, file] = /^content\/([^/]+)\/([^/#]+)\.mdx?/.exec(q.source) ?? [];
      if (dir !== quiz.topicId) continue;
      assert.ok(coreOf(dir).includes(file), `${q.id} cites ${q.source}, which is not core in ${dir}`);
    }
  }
});

test("pages that repeat an essential page say so, instead of hiding it", () => {
  const sdet = spec.sdet.core!;
  const ui = sdet.find((c) => c.slug === "playwright-ui");
  assert.ok(ui && /overlap/i.test(ui.why), "sdet/playwright-ui is core (the quiz cites it) and its reason names the overlap");
  assert.ok(sdet.some((c) => c.slug === "playwright-api"), "sdet/playwright-api is distinct and stays core");
  assert.match(spec["ai-agents"].rule, /Harness/, "the ai-agents rule points at the Harness module");
  assert.match(spec["ai-agents"].rule, /overlap/i);
});

test("resolveCoreTopic gives every essential topic its pages with reading minutes, and fails on a bad slug", () => {
  // Only the essential modules: the Linux pages are defined in code, so they have no MDX file to measure.
  const ids = new Set<string>(essential.map((t) => t.id));
  const minutes = Object.fromEntries(CONTENT_PAGES.filter((p) => ids.has(p.dir)).map((p) => [p.href, getReadingMinutes(p.dir, p.slug)]));
  for (const t of essential) {
    const r = resolveCoreTopic(t.id, CONTENT_PAGES, minutes);
    assert.ok(r, `${t.id} resolves`);
    assert.equal(r.totalPages, pagesOf(t.id).length);
    assert.equal(r.core.length + r.other.length, r.totalPages);
    assert.ok(r.coreMinutes > 0 && r.core.every((p) => p.minutes > 0), `${t.id}: core pages have reading minutes`);
    if (r.all) assert.equal(r.other.length, 0);
    else assert.ok(r.other.length > 0 && r.otherMinutes > 0 && r.skipNote);
  }
  assert.equal(resolveCoreTopic("linux", CONTENT_PAGES, minutes), null, "a Tier 3 topic has no core entry");
  const saved = CORE_PAGES.sdet;
  try {
    (CORE_PAGES as Record<string, unknown>).sdet = { rule: "x".repeat(40), core: [{ slug: "no-such-page", why: "x".repeat(30) }], skipNote: "x".repeat(50) };
    assert.throws(() => resolveCoreTopic("sdet", CONTENT_PAGES, minutes), /no page no-such-page/);
  } finally {
    (CORE_PAGES as Record<string, unknown>).sdet = saved;
  }
});

test("the page shows the core pages with links, and the docs table them and say how they were chosen", () => {
  const ui = readFileSync(join(ROOT, "components/pages/UltralearningPage.tsx"), "utf8");
  assert.match(ui, /resolveCoreTopic|CorePages/);
  const doc = readFileSync(join(ROOT, "docs/ultralearning-roadmap.md"), "utf8");
  assert.match(doc, /core pages/i);
  for (const id of Object.keys(spec)) {
    const row = doc.split("\n").find((l) => l.includes(`\`${id}\``) && /core/i.test(l));
    assert.ok(row, `no core-pages line for ${id} in the docs`);
  }
});
