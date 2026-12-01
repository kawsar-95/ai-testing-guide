/**
 * Page-level 80/20 for the testing guide: which pages of a Tier 1 or Tier 2 module to read first.
 *
 * The Ultralearning page tiers whole topics (lib/ultralearning/topics.ts). This file goes one level down,
 * for the 12 topics that are essential. A small module is core as a whole (`all: true`). A large module
 * lists the pages to read first (`core`) and says in `skipNote` what to put off. Nothing is deleted: a page
 * that is not core keeps its place and its link.
 *
 * How the picks were made:
 * - Every page that one of the topic's quiz questions cites is core, so the quiz never asks about a page that
 *   the path leaves out (tests/core-pages.test.ts checks this).
 * - The rest is chosen for the work of an AI-ready QA/SDET: build the agentic QA workflow, test AI systems,
 *   and put the tests in CI.
 * - Content overlap numbers come from a TF-IDF comparison of the prose of every page. A high number flags
 *   two pages for a person to read. It is not proof of a copy.
 *
 * Tier 3 and Tier 4 topics have no entry. They are put off as a whole until a task needs them.
 */
import type { TopicId } from "./topics.ts";

export type CorePage = {
  /** The page slug inside the module (the file name of content/<topic>/<slug>.mdx without the extension). */
  slug: string;
  /** One short reason why this page is core. */
  why: string;
};

export type CoreSpec =
  | { rule: string; all: true }
  | { rule: string; all?: false; core: readonly CorePage[]; skipNote: string };

export const CORE_PAGES: Partial<Record<TopicId, CoreSpec>> = {
  // ---------- Tier 1 ----------
  "agentic-qa": {
    all: true,
    rule: "Every page is a step in the agentic QA workflow. This module is the job itself. Read the pages in order.",
  },
  extend: {
    all: true,
    rule: "Skills, subagents, hooks, MCP and plugins are the parts that every agentic QA workflow is built from.",
  },
  automate: {
    all: true,
    rule: "Headless runs, GitHub Actions and Playwright put your tests into CI.",
  },
  "ai-ml-testing": {
    rule: "Keep the pages that teach the test methods: evals, hallucination checks, RAG, agents, red teaming and CI. Do the capstone for practice.",
    core: [
      { slug: "ai-ml-for-testers", why: "What AI and ML change for a tester." },
      { slug: "llm-tokens-temperature", why: "Why the same prompt gives different answers." },
      { slug: "prompt-testing", why: "How to test a prompt like code." },
      { slug: "promptfoo-first-eval", why: "Run your first eval. Every later page builds on it." },
      { slug: "promptfoo-assertions", why: "Assertions and LLM-as-judge for output you cannot match exactly." },
      { slug: "deepeval-pytest", why: "Put LLM evals into pytest." },
      { slug: "hallucination-detection", why: "Find answers that the sources do not support." },
      { slug: "rag-testing-basics", why: "Test retrieval and answers as two separate steps." },
      { slug: "llm-api-testing", why: "Test an LLM API the way you test any API." },
      { slug: "chatbot-ui-testing", why: "Drive a chatbot UI with Playwright." },
      { slug: "langgraph-agent-testing", why: "Test an agent that is built as a graph." },
      { slug: "owasp-llm-risks", why: "The standard list of LLM risks to test against." },
      { slug: "red-teaming", why: "Attack your own app before someone else does." },
      { slug: "guardrails-bias", why: "Check the controls and the bias of an output." },
      { slug: "ai-test-strategy", why: "Plan what to test and in which order." },
      { slug: "capstone-project-setup", why: "Build the app that you will test (project)." },
      { slug: "capstone-test-pipeline", why: "Run eval, red team and UI tests together (project)." },
      { slug: "capstone-cicd-presentation", why: "Run it in CI and present the evidence (project)." },
      { slug: "agent-architecture", why: "Know the parts of the agent that you are testing." },
      { slug: "agent-decision-testing", why: "Test the choices that an agent makes." },
      { slug: "multi-agent-testing", why: "Test agents that work together." },
      { slug: "cicd-eval-pipelines", why: "Gate a release on eval results." },
    ],
    skipNote:
      "Pages such as structured outputs, model comparison, vector databases, multimodal, fine-tuned models, drift, load testing and the advanced capstone go deeper. Take them when a project needs them.",
  },
  harness: {
    all: true,
    rule: "The six pages explain how an agent runs. Read them all to debug an agent.",
  },

  // ---------- Tier 2 ----------
  foundations: {
    all: true,
    rule: "Four short pages on how Claude Code works and how to prompt it. Read them all.",
  },
  "getting-started": {
    all: true,
    rule: "Install, pick a model and set a permission mode. Nothing else runs without these.",
  },
  configure: {
    all: true,
    rule: "CLAUDE.md and settings are how you make an agent follow your rules.",
  },
  "case-study": {
    all: true,
    rule: "The case study is the worked example, so every page is practice.",
  },
  "ai-agents": {
    all: true,
    rule: "Ten short pages on the stages of one agent run. Five of them (agent basics, build context, the stop check, memory and guardrails) repeat pages of the Harness module (content overlap 0.37 to 0.48). Read Harness first, then skim those five.",
  },
  "ai-engineering": {
    rule: "Keep the pages on the building blocks that you test: prompts, APIs, RAG, context, evals, tools, structured output, guardrails, security and CI.",
    core: [
      { slug: "prompt-engineering", why: "The base skill for every LLM feature." },
      { slug: "calling-llm-apis", why: "How an app calls a model, and what can fail." },
      { slug: "rag-basics", why: "The RAG design that you will test most." },
      { slug: "context-engineering", why: "What goes into the context decides the answer." },
      { slug: "model-evaluation", why: "How to measure model quality." },
      { slug: "tool-calling", why: "How a model calls tools." },
      { slug: "structured-outputs", why: "Output that a test can check." },
      { slug: "guardrails-and-safety", why: "The controls that a red team tries to break." },
      { slug: "security", why: "The security risks of an AI system." },
      { slug: "ci-cd-for-ai", why: "Release AI changes with checks." },
    ],
    skipNote:
      "The other pages cover chatbots, LangChain, vector databases, fine-tuning, pipelines, routing, latency, cost, infrastructure, monitoring, human-in-the-loop, governance and system design. Take them when a project needs them.",
  },
  sdet: {
    rule: "Keep the pages on API tests, TypeScript, SQL and Playwright. They are the base of backend and browser test automation.",
    core: [
      { slug: "api-testing-postman", why: "API testing is the base of backend test automation." },
      { slug: "typescript", why: "Playwright tests are written in TypeScript." },
      { slug: "sql-mysql", why: "Check data with SQL when you investigate a bug." },
      { slug: "playwright-ui", why: "The SDET view of Playwright. It repeats part of the Agentic QA Playwright page (overlap 0.68)." },
      { slug: "playwright-api", why: "Automate API tests with Playwright." },
    ],
    skipNote:
      "JavaScript basics, problem solving, and the backend and frontend build pages are useful if you build apps. Take them when a project needs them.",
  },
};

/** One page of a topic, as the Ultralearning page lists it. */
export type ResolvedCorePage = { slug: string; href: string; title: string; minutes: number; core: boolean; why: string | null };

export type ResolvedCoreTopic = {
  rule: string;
  all: boolean;
  skipNote: string | null;
  /** The core pages, in module order. */
  core: ResolvedCorePage[];
  /** The pages that are put off, in module order. Empty when the whole module is core. */
  other: ResolvedCorePage[];
  coreMinutes: number;
  otherMinutes: number;
  totalPages: number;
};

export type PageLike = { href: string; title: string; dir: string; slug: string };

/**
 * The pages of a topic with their reading minutes. `pages` is CONTENT_PAGES and `minutesByHref` comes from
 * the build (lib/reading-time.ts). Throws if a core slug is not a page of the module, so `next build` fails
 * instead of the page showing a dead link.
 */
export function resolveCoreTopic(
  topicId: TopicId,
  pages: readonly PageLike[],
  minutesByHref: Readonly<Record<string, number>>,
): ResolvedCoreTopic | null {
  const spec = CORE_PAGES[topicId];
  if (!spec) return null;
  const own = pages.filter((p) => p.dir === topicId);
  const bySlug = new Map(own.map((p) => [p.slug, p]));
  const why = new Map<string, string>();
  if (!spec.all) {
    for (const c of spec.core) {
      if (!bySlug.has(c.slug)) throw new Error(`ultralearning core: ${topicId} has no page ${c.slug}`);
      if (why.has(c.slug)) throw new Error(`ultralearning core: ${topicId} lists page ${c.slug} twice`);
      why.set(c.slug, c.why);
    }
  }
  const resolved: ResolvedCorePage[] = own.map((p) => ({
    slug: p.slug,
    href: p.href,
    title: p.title,
    minutes: minutesByHref[p.href] ?? 0,
    core: spec.all ? true : why.has(p.slug),
    why: why.get(p.slug) ?? null,
  }));
  const core = resolved.filter((p) => p.core);
  const other = resolved.filter((p) => !p.core);
  const sum = (list: ResolvedCorePage[]) => list.reduce((total, p) => total + p.minutes, 0);
  return {
    rule: spec.rule,
    all: Boolean(spec.all),
    skipNote: spec.all ? null : spec.skipNote,
    core,
    other,
    coreMinutes: sum(core),
    otherMinutes: sum(other),
    totalPages: resolved.length,
  };
}
