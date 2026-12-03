import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  BOOKMARKS_KEY,
  CONTENT_PAGES,
  LAST_PAGE_KEY,
  PAGE_READ_KEY,
  PROGRESS_KEYS,
  exportProgress,
} from "../lib/reading-state.ts";
import { sitemapPaths } from "../lib/sitemap.ts";

test("CONTENT_PAGES has the 329 content pages, each once and each a known route", () => {
  assert.equal(CONTENT_PAGES.length, 329);
  assert.equal(new Set(CONTENT_PAGES.map((p) => p.href)).size, 329);
  const paths = new Set(sitemapPaths());
  for (const page of CONTENT_PAGES) assert.ok(paths.has(page.href), page.href);
});

test("CONTENT_PAGES counts per module", () => {
  const counts: Record<string, number> = {};
  for (const page of CONTENT_PAGES) counts[page.module] = (counts[page.module] ?? 0) + 1;
  assert.deepEqual(counts, { tutorial: 43, linux: 12, fundamentals: 11, "system-design": 15, architecture: 20, course: 40, k6: 20, "ai-engineering": 28, harness: 6, "ai-skills": 20, "ai-concepts": 9, "agent-memory": 7, "ai-agents": 10, "ai-ml-testing": 47, devops: 24, security: 8, sdet: 9 });
});

test("every content page points to its MDX file, and a Linux stage to its command sheet", () => {
  for (const page of CONTENT_PAGES) {
    const file =
      page.module === "linux" ? `../lib/linux/sheets/${page.slug}.ts` : `../content/${page.dir}/${page.slug}.mdx`;
    assert.ok(existsSync(new URL(file, import.meta.url)), page.href);
  }
});

test("the storage keys", () => {
  assert.equal(PAGE_READ_KEY, "page-read");
  assert.equal(BOOKMARKS_KEY, "page-bookmarks");
  assert.equal(LAST_PAGE_KEY, "last-page");
  assert.deepEqual(PROGRESS_KEYS, [
    "page-read",
    "page-bookmarks",
    "last-page",
    "linux-progress",
    "fundamentals-progress",
    "architecture-progress",
    "course-progress",
    "k6-progress",
    "ai-engineering-progress",
    "ai-skills-progress",
    "ai-concepts-progress",
    "agent-memory-progress",
    "ai-agents-progress",
    "ai-ml-testing-progress",
    "security-progress",
    "sdet-progress",
    "ultralearning-mastery",
  ]);
});

test("exportProgress has version 1, the time, and all 14 keys", () => {
  const now = new Date("2026-10-22T08:00:00Z");
  const storage = { getItem: (key: string) => (key === "page-read" ? '["/extend/hooks/"]' : null) };
  const file = exportProgress(storage, now);
  assert.equal(file.version, 1);
  assert.equal(file.exported, "2026-10-22T08:00:00.000Z");
  assert.deepEqual(Object.keys(file.data), PROGRESS_KEYS);
  assert.equal(file.data["page-read"], '["/extend/hooks/"]');
  assert.equal(file.data["linux-progress"], null);
});
