import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { GROUPS, PAGES, getNeighbors, getPage } from "../lib/nav.ts";

const routeMap: Record<string, string> = JSON.parse(
  readFileSync(new URL("../scripts/route-map.json", import.meta.url), "utf8"),
);
const routes = new Set(Object.values(routeMap));

/** Every tutorial content/<group>/<slug>.mdx file (not content/system-design/, content/fundamentals/, content/architecture/, content/course/, content/k6/, content/ai-engineering/, content/harness/, content/ai-skills/, content/ai-concepts/, content/agent-memory/, content/ai-agents/, content/ai-ml-testing/, content/devops/, content/security/, or content/sdet/), as "<group>/<slug>". */
const mdxFiles = readdirSync(new URL("../content", import.meta.url), { recursive: true, encoding: "utf8" })
  .filter(
    (file) =>
      file.endsWith(".mdx") &&
      !file.startsWith("system-design/") &&
      !file.startsWith("fundamentals/") &&
      !file.startsWith("architecture/") &&
      !file.startsWith("course/") &&
      !file.startsWith("k6/") &&
      !file.startsWith("ai-engineering/") &&
      !file.startsWith("harness/") &&
      !file.startsWith("ai-skills/") &&
      !file.startsWith("ai-concepts/") &&
      !file.startsWith("agent-memory/") &&
      !file.startsWith("ai-agents/") &&
      !file.startsWith("ai-ml-testing/") &&
      !file.startsWith("devops/") &&
      !file.startsWith("security/") &&
      !file.startsWith("sdet/"),
  )
  .map((file) => file.replace(/\.mdx$/, ""))
  .sort();

test("PAGES lists exactly the content/**/*.mdx files", () => {
  assert.deepEqual(PAGES.map((p) => `${p.group}/${p.slug}`).sort(), mdxFiles);
});

test("every MDX file exports its metadata", () => {
  for (const file of mdxFiles) {
    const source = readFileSync(new URL(`../content/${file}.mdx`, import.meta.url), "utf8");
    assert.match(source, /^export const metadata = \{/m, `content/${file}.mdx has no "export const metadata"`);
  }
});

test("part numbers run 1..PAGES.length in order", () => {
  assert.deepEqual(
    PAGES.map((p) => p.part),
    Array.from({ length: PAGES.length }, (_, i) => i + 1),
  );
});

test("the order of the pages is pinned", () => {
  assert.deepEqual(
    PAGES.map((p) => p.href),
    [
      "/getting-started/setup/",
      "/getting-started/models/",
      "/getting-started/permission-modes/",
      "/foundations/how-claude-code-works/",
      "/foundations/prompting/",
      "/foundations/test-design/",
      "/foundations/principles/",
      "/configure/claude-md/",
      "/configure/settings/",
      "/extend/skills/",
      "/extend/subagents/",
      "/extend/hooks/",
      "/extend/mcp/",
      "/extend/plugins/",
      "/automate/headless/",
      "/automate/github-actions/",
      "/automate/playwright/",
      "/case-study/overview/",
      "/case-study/codebase-tour/",
      "/case-study/bug-hunt/",
      "/case-study/pr-review/",
      "/case-study/test-and-retest/",
      "/case-study/automation/",
      "/case-study/lessons/",
      "/agentic-qa/claude-for-qa/",
      "/agentic-qa/qa-workspace/",
      "/agentic-qa/project-setup/",
      "/agentic-qa/requirements/",
      "/agentic-qa/blast-radius/",
      "/agentic-qa/test-charters/",
      "/agentic-qa/test-execution/",
      "/agentic-qa/multi-agent-qa/",
      "/agentic-qa/playwright-with-claude/",
      "/agentic-qa/playwright-framework/",
      "/agentic-qa/api-contract-testing/",
      "/agentic-qa/accessibility-visual-testing/",
      "/agentic-qa/flaky-test-management/",
      "/agentic-qa/testing-your-claude-setup/",
      "/agentic-qa/coding-agent-security/",
      "/agentic-qa/agent-trace-debugging/",
      "/agentic-qa/mobile-app-testing/",
      "/agentic-qa/testing-agent-memory/",
      "/agentic-qa/ai-testing-tool-map/",
    ],
  );
});

test("the page titles are pinned", () => {
  assert.deepEqual(
    PAGES.map((p) => p.title),
    [
      "Install Claude Code",
      "Claude Models",
      "Permission Modes",
      "How Claude Code Works",
      "Prompting for QA",
      "Test Design with Claude",
      "Key Principles",
      "CLAUDE.md & Memory",
      "Settings & the .claude Folder",
      "Skills & Commands",
      "Subagents",
      "Hooks",
      "MCP Servers",
      "Plugins & Marketplaces",
      "Headless & CI",
      "GitHub Actions",
      "Browser Testing with Playwright",
      "The Practice Project",
      "The dMoney Codebase",
      "Bug Hunting with a Review Gate",
      "From Issue to Reviewed PR",
      "Design, Execute, Fix, Retest",
      "Load and Browser Automation",
      "What to Fix in the Setup",
      "Claude for Professional QA",
      "QA Workspace & Tooling",
      "Project, Jira, GitHub & MCP Setup",
      "Requirement Analysis & Acceptance Criteria",
      "Test Design & Blast Radius",
      "Exploring Features with Test Charters",
      "Test Execution & Bug Investigation",
      "A Multi-Agent QA System",
      "Playwright Automation with Claude",
      "Playwright Framework & the Agentic QA Workflow",
      "API & Contract Testing",
      "Accessibility & Visual Testing",
      "Flaky Tests & Suite Health",
      "Testing Your Own Claude Setup",
      "Securing a Coding Agent",
      "Debugging an Agent with Traces",
      "Mobile App Testing",
      "Testing Agent Memory",
      "Choosing an AI Testing Tool",
    ],
  );
});

test("groups are in sidebar order", () => {
  assert.deepEqual(
    GROUPS.map((g) => g.slug),
    ["getting-started", "foundations", "configure", "extend", "automate", "case-study", "agentic-qa"],
  );
  assert.deepEqual(
    GROUPS.map((g) => g.pages.length),
    [3, 4, 2, 5, 3, 7, 19],
  );
});

test("PAGES is the flat list of the group pages", () => {
  assert.deepEqual(PAGES, GROUPS.flatMap((g) => g.pages));
});

test("every href is /<group>/<page>/ and is a known route", () => {
  for (const page of PAGES) {
    assert.match(page.href, /^\/[a-z-]+\/[a-z-]+\/$/);
    assert.equal(page.href, `/${page.group}/${page.slug}/`);
    assert.ok(
      routes.has(page.href),
      `${page.href} is not a value in scripts/route-map.json. Add it, or check_routes.py and check_outline.py skip the page.`,
    );
  }
});

test("every page has a title and a description", () => {
  for (const page of PAGES) {
    assert.ok(page.title.length > 0, page.href);
    assert.ok(page.description.length > 0, page.href);
    assert.equal(typeof page.tagline, "string", page.href);
  }
});

test("the route map is the identity map of home plus every page", () => {
  assert.deepEqual(routeMap, Object.fromEntries(["/", ...PAGES.map((p) => p.href)].map((r) => [r, r])));
});

test("getPage finds a page and rejects unknown params", () => {
  assert.equal(getPage("extend", "hooks")?.title, "Hooks");
  assert.equal(getPage("extend", "setup"), undefined);
  assert.equal(getPage("nope", "hooks"), undefined);
});

test("getNeighbors: the chain starts at setup and ends at the last Agentic QA page", () => {
  assert.equal(getNeighbors("getting-started", "setup").prev, undefined);
  assert.equal(getNeighbors("getting-started", "setup").next?.slug, "models");
  assert.equal(getNeighbors("case-study", "lessons").next?.slug, "claude-for-qa");
  assert.equal(getNeighbors("case-study", "lessons").prev?.slug, "automation");
  assert.equal(getNeighbors("agentic-qa", "playwright-framework").next?.slug, "api-contract-testing");
  assert.equal(getNeighbors("agentic-qa", "playwright-framework").prev?.slug, "playwright-with-claude");
  assert.equal(getNeighbors("agentic-qa", "ai-testing-tool-map").next, undefined);
  assert.equal(getNeighbors("agentic-qa", "ai-testing-tool-map").prev?.slug, "testing-agent-memory");
});

test("getNeighbors crosses group borders", () => {
  assert.equal(getNeighbors("foundations", "how-claude-code-works").prev?.slug, "permission-modes");
  assert.equal(getNeighbors("extend", "plugins").next?.slug, "headless");
  assert.equal(getNeighbors("automate", "playwright").next?.slug, "overview");
});

test("every page has a tagline of 1 to 8 words", () => {
  assert.equal(PAGES.length, 43);
  for (const page of PAGES) {
    const words = page.tagline.trim().split(/\s+/).filter(Boolean);
    assert.ok(words.length >= 1 && words.length <= 8, `${page.href}: "${page.tagline}" has ${words.length} words`);
    assert.doesNotMatch(page.tagline, /\d/, `${page.href}: a tagline has no numbers`);
  }
});

test("the taglines are all different", () => {
  assert.equal(new Set(PAGES.map((p) => p.tagline)).size, PAGES.length);
});
