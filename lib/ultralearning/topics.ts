/**
 * The 80/20 Ultralearning audit: every topic of the site, classified into four tiers by real
 * practical impact for an AI-ready QA/SDET engineer (not an arbitrary split). A topic here is one
 * `ContentPage["dir"]` value (see lib/reading-state.ts): the 7 tutorial groups, Linux, Fundamentals,
 * and the 14 flat modules — the same 23 groups the dashboard already counts pages by. This file does
 * not duplicate content; it only adds a learning layer (tier, prerequisites, drills, mastery
 * criteria) on top of the existing module registries.
 *
 * Tier 1 Critical (~20%): the daily-driver skills of agentic QA — build these to fluency first.
 * Tier 2 Important (~30%): used often, needed soon after Tier 1.
 * Tier 3 Supporting (~30%): learn on demand, when a task needs it.
 * Tier 4 Specialization (~20%): defer until a Tier 1-3 skill creates a real need for it.
 */
import type { ContentPage } from "../reading-state.ts";
import { PRIORITY_DATA, type TopicPriorityData } from "./priority-data.ts";

export type { TopicPriority, PriorityRationale } from "./priority-data.ts";

export type Tier = 1 | 2 | 3 | 4;

/** One topic's id: the folder/module id used across CONTENT_PAGES, dashboard rows, and progress keys. */
export type TopicId = ContentPage["dir"];

type BaseTopic = {
  id: TopicId;
  title: string;
  tier: Tier;
  /** Tier 1 and 2 topics are essential; Tier 3 and 4 are optional until needed. */
  essential: boolean;
  /** Why this topic has real, measured impact for the target learner (an AI-ready QA/SDET). */
  why: string;
  /** What to be able to explain without notes. */
  understand: readonly string[];
  /** What to be able to do, hands-on. */
  doAction: readonly string[];
  /** Topic ids to cover first. */
  prerequisites: readonly TopicId[];
  /** One concrete, practical exercise (retrieval + directness, per Ultralearning). */
  exercise: string;
  /** The observable bar for "mastered" — never a page visit. */
  masteryCriteria: string;
  /** Rough focused-study hours to go from zero to the mastery bar. */
  effortHours: number;
  /** Other topic ids this one significantly overlaps with, and how to resolve the overlap. */
  overlaps?: { with: readonly TopicId[]; note: string };
};

/** A topic with its priority ratings and optional tier note. */
export type UltralearningTopic = BaseTopic & TopicPriorityData;

const BASE_TOPICS: readonly BaseTopic[] = [
  // ---------- Tier 1: Critical 20% — learn deeply, daily-driver skills ----------
  {
    id: "agentic-qa",
    title: "Agentic QA",
    tier: 1,
    essential: true,
    why: "This is the job itself: requirement analysis, test design, execution, and a multi-agent QA system built with Claude Code on a real project. Everything else in this roadmap supports this topic.",
    understand: [
      "The agentic loop, the harness, context window, memory, and tokens, as they apply to a tester's day",
      "Blast-radius thinking: positive, negative, boundary, integration, regression, and adversarial test design",
      "The roles of a multi-agent QA system: analyst, designer, executor, reviewer, and their context boundaries",
    ],
    doAction: [
      "Set up a `.claude` workspace with rules, permissions, and MCP connections to Jira, a test database, and GitHub",
      "Turn a vague story into acceptance criteria and a blast-radius test list",
      "Run a Playwright regression suite with an agent, triage failures, and file bugs through an approval gate",
    ],
    prerequisites: ["foundations", "extend"],
    exercise: "Pick one open story in the dMoney practice app (content/case-study). Write acceptance criteria, a blast-radius list, and execute at least 5 of those tests with Claude Code, filing one real bug report with evidence.",
    masteryCriteria: "Score 80%+ on the Agentic QA quiz AND produce one acceptance-criteria + blast-radius document reviewed against the mastery checklist, not just a page visit.",
    effortHours: 20,
    overlaps: { with: ["case-study"], note: "case-study is the fully worked example of agentic-qa's own workflow; read agentic-qa for the concepts, case-study to see them run end to end." },
  },
  {
    id: "extend",
    title: "Extend (Skills, Subagents, Hooks, MCP, Plugins)",
    tier: 1,
    essential: true,
    why: "Skills, subagents, hooks, and MCP servers are the primitives every agentic QA workflow is built from. Without these, a tester can only prompt — not build repeatable, reviewable automation.",
    understand: [
      "What a SKILL.md is and when to reach for a skill over a long prompt",
      "Why a subagent gets its own tool list and context, and when to split work across subagents",
      "What a hook can block or auto-run, and what an MCP server actually connects to",
    ],
    doAction: [
      "Write one SKILL.md for a recurring QA task (e.g. find-bug) with a clear trigger and steps",
      "Define a subagent with a narrowed tool list for a single QA role",
      "Wire one hook that blocks an edit to a protected file, and connect one MCP server (e.g. Playwright MCP)",
    ],
    prerequisites: ["foundations", "configure"],
    exercise: "Build a working `find-bug` skill and a `qa-agent` subagent in a scratch repo; show the hook blocking a protected-file edit with a real Claude Code transcript.",
    masteryCriteria: "Score 80%+ on the Extend quiz AND have a skill + subagent + hook that run successfully in a live session (not just code written).",
    effortHours: 14,
  },
  {
    id: "automate",
    title: "Automate (Headless/CI, GitHub Actions, Playwright)",
    tier: 1,
    essential: true,
    why: "Running Claude Code in CI and building real Playwright suites is the automation half of the job — the other half of agentic QA. This is where agent output becomes a repeatable, reviewable pipeline.",
    understand: [
      "How a headless Claude Code run differs from an interactive one, and what it can/can't do unattended",
      "How @claude responds to a PR, and what a custom review step in CI adds",
      "Locators, web-first assertions, waits, and fixtures in Playwright Test",
    ],
    doAction: [
      "Run Claude Code headless in a script with no interactive session",
      "Set up the Claude Code GitHub Action to answer @claude and run a test-review step",
      "Generate, run, and heal a Playwright test with Playwright MCP",
    ],
    prerequisites: ["extend"],
    exercise: "Add a GitHub Actions job that runs a Playwright suite headlessly and have Claude Code triage any failure from the CI log alone.",
    masteryCriteria: "Score 80%+ on the Automate quiz AND a CI run (screenshot/log) showing a headless Claude Code or Playwright job passing on a real repo.",
    effortHours: 16,
  },
  {
    id: "ai-ml-testing",
    title: "AI/ML Testing",
    tier: 1,
    essential: true,
    why: "The single largest module (47 pages) and the direct answer to 'how do I test AI systems': prompts, evals, hallucination detection, RAG, agents, red teaming, and CI eval gates. This is the specialist skill that differentiates an AI-ready QA engineer.",
    understand: [
      "How tokens and temperature change model behavior, and where each layer of an AI feature can be tested",
      "How Promptfoo and DeepEval evals work, and what a judge model checks",
      "How RAG, chunking, and embeddings fail, and the OWASP Top 10 for LLM applications",
    ],
    doAction: [
      "Write and break a prompt on purpose, then test its structured output",
      "Run a Promptfoo eval and a DeepEval pytest suite, and detect one induced hallucination",
      "Test a RAG pipeline's retrieval quality and run one red-team probe against an agent",
    ],
    prerequisites: ["ai-concepts", "ai-agents"],
    exercise: "Build a Promptfoo eval suite (5+ assertions) against a prompt of your choosing, intentionally break retrieval in a toy RAG setup, and document the failure mode found.",
    masteryCriteria: "Score 80%+ on the AI/ML Testing quiz AND a working eval suite (Promptfoo or DeepEval config file) that catches at least one injected regression.",
    effortHours: 40,
    overlaps: { with: ["ai-engineering", "ai-concepts", "ai-agents"], note: "ai-concepts/ai-agents are the primer (how it works); ai-engineering is how to build it; ai-ml-testing is how to test it — read in that order, don't re-learn the same primer three times." },
  },
  {
    id: "harness",
    title: "AI Harnesses",
    tier: 1,
    essential: true,
    why: "Debugging an agent that misbehaves requires knowing what the harness around the model is doing: the loop, tool calling, context management, checkpoints, permissions, and guardrails. This is the mental model for why Claude Code (or any agent) did what it did.",
    understand: [
      "The agent loop and how a tool call is dispatched and returned",
      "How context is managed/compacted as a session grows",
      "What a checkpoint, a permission mode, a sandbox, and a guardrail each protect against",
    ],
    doAction: [
      "Trace one full agent turn: trigger → context build → decision → tool call → stop check",
      "Explain a compaction event from a real transcript",
      "Configure a permission mode and a guardrail for a sensitive operation",
    ],
    prerequisites: ["ai-agents"],
    exercise: "Take a real Claude Code session transcript and annotate each step with the harness term it matches (loop, tool call, context management, checkpoint, permission, guardrail).",
    masteryCriteria: "Score 80%+ on the Harness quiz AND a correctly annotated transcript reviewed against the six terms.",
    effortHours: 8,
  },

  // ---------- Tier 2: Important 30% ----------
  {
    id: "foundations",
    title: "Foundations (How Claude Code Works, Prompting, Test Design, Principles)",
    tier: 2,
    essential: true,
    why: "The agentic loop, QA-specific prompting, and ISTQB test design are the base every later Tier 1 skill assumes. Skip this and Tier 1 topics will not stick.",
    understand: ["The agentic loop, tools, context window, compaction, and checkpoints", "ISTQB test design techniques applied to a real requirement", "Eight principles for reliable testing with an agent"],
    doAction: ["Write a specific, checkable prompt for a QA task", "Turn one requirement into boundary and equivalence-class test cases"],
    prerequisites: ["getting-started"],
    exercise: "Take one real user story and derive test cases with two ISTQB techniques (equivalence partitioning + boundary value analysis), then verify Claude Code's own suggestions against them.",
    masteryCriteria: "Score 80%+ on the Foundations quiz.",
    effortHours: 8,
  },
  {
    id: "getting-started",
    title: "Getting Started (Setup, Models, Permission Modes)",
    tier: 2,
    essential: true,
    why: "Nothing else runs without a working CLI, the right model choice, and an understood permission mode — low depth, but a hard blocker if skipped.",
    understand: ["Opus vs Sonnet vs Haiku trade-offs", "Plan-first vs ask-first vs autonomous permission modes"],
    doAction: ["Install and authenticate Claude Code", "Pick a permission mode appropriate to a task's risk"],
    prerequisites: [],
    exercise: "Install Claude Code, run one task in each of the three permission modes, and note the practical difference observed.",
    masteryCriteria: "Score 80%+ on the Getting Started quiz.",
    effortHours: 3,
  },
  {
    id: "configure",
    title: "Configure (CLAUDE.md & Memory, Settings)",
    tier: 2,
    essential: true,
    why: "CLAUDE.md and settings.json are how a team's conventions and guardrails persist across sessions — the backbone of any repeatable agentic workflow.",
    understand: ["What belongs in CLAUDE.md vs what belongs in a skill", "The purpose of each file inside `.claude/`"],
    doAction: ["Write a CLAUDE.md capturing one real project's stack and conventions", "Configure settings.json permissions for a QA workspace"],
    prerequisites: ["getting-started"],
    exercise: "Write a CLAUDE.md for a real or practice repo and verify Claude Code actually follows one convention from it in a fresh session.",
    masteryCriteria: "Score 80%+ on the Configure quiz.",
    effortHours: 4,
  },
  {
    id: "case-study",
    title: "Case Study (The dMoney Practice Project)",
    tier: 2,
    essential: true,
    why: "A fully worked, end-to-end example of agentic QA: bug hunt, PR review, test-and-retest, and load/browser automation on one real codebase. It is where Tier 1 skills are rehearsed together.",
    understand: ["How a find-bug skill + a review gate reduces false bug reports", "How a blast-radius report scopes a PR review", "What the setup's own early mistakes were and why they were fixed"],
    doAction: ["Run the bug-hunt skill against the dMoney app", "Produce a PR-review blast-radius report", "Run the k6 concurrency test and the role-based Playwright suite"],
    prerequisites: ["agentic-qa"],
    exercise: "Clone the dMoney practice app, run the bug-hunt skill, and produce one bug report with evidence end to end.",
    masteryCriteria: "Score 80%+ on the Case Study quiz AND one real bug report produced from the practice app.",
    effortHours: 12,
    overlaps: { with: ["agentic-qa"], note: "see agentic-qa's overlap note." },
  },
  {
    id: "ai-agents",
    title: "How AI Agents Work",
    tier: 2,
    essential: true,
    why: "The conceptual loop (trigger, context, decision, tools, stop check, memory, guardrails, output) underlies every agent you will test or build with. A short module (10 pages) with outsized leverage as a prerequisite.",
    understand: ["What starts an agent run", "The loop: build context → model decides → act with tools → stop check", "Memory, guardrails, observability, and the final output"],
    doAction: ["Diagram one agent's loop from a real trace", "Identify the stop condition in a given transcript"],
    prerequisites: [],
    exercise: "Diagram the full loop of one real Claude Code or LangChain agent run you've observed, labeling each of the 8 loop/wrapper stages.",
    masteryCriteria: "Score 80%+ on the AI Agents quiz.",
    effortHours: 6,
    overlaps: { with: ["ai-concepts", "ai-engineering"], note: "see ai-ml-testing's overlap note." },
  },
  {
    id: "ai-engineering",
    title: "AI Engineering",
    tier: 2,
    essential: true,
    why: "Knowing how AI systems are actually built (prompts, RAG, agents, evals, guardrails, observability, system design) is what lets a tester ask the right questions and design the right tests, even without writing the production code.",
    understand: ["The pipeline from prompt to structured output to tool-calling to RAG to agents", "What model evaluation, guardrails, and observability mean in production", "Latency/cost trade-offs and why they matter to testing"],
    doAction: ["Call an LLM API and get a structured (JSON) output", "Build a minimal RAG pipeline over a small document set", "Set up one observability trace for an agent call"],
    prerequisites: ["ai-agents", "ai-concepts"],
    exercise: "Build the smallest possible RAG pipeline (one document, one query) and show the retrieved chunk plus the model's answer, side by side.",
    masteryCriteria: "Score 80%+ on the AI Engineering quiz AND one working RAG-pipeline demo.",
    effortHours: 18,
    overlaps: { with: ["ai-ml-testing", "ai-concepts", "ai-agents"], note: "see ai-ml-testing's overlap note." },
  },
  {
    id: "sdet",
    title: "SDET Roadmap",
    tier: 2,
    essential: true,
    why: "The full-stack SDET curriculum (API testing, JS/TS, SQL, backend/frontend, Playwright, CI/CD) is the generalist backbone that agentic QA skills sit on top of. Most of its steps are links into modules already covered elsewhere in this roadmap, so it mainly adds API testing, JS/TS, SQL, and the practice backend/frontend.",
    understand: ["Why a tester benefits from reading/writing the backend and frontend under test", "Core SQL joins/filters used to verify what an app actually persisted", "Where this roadmap's own steps map onto other modules (Docker, k6, Architecture, Linux, Security)"],
    doAction: ["Send and assert on requests in Postman, including a CLI run of a collection", "Write one SQL query joining two tables to verify a business rule", "Build a tiny REST endpoint and a tiny React/Next.js page to understand what you test"],
    prerequisites: ["foundations"],
    exercise: "Build a 2-endpoint Express API with a MySQL-backed check, then verify its behavior with a Postman collection run from the CLI.",
    masteryCriteria: "Score 80%+ on the SDET quiz.",
    effortHours: 30,
  },

  // ---------- Tier 3: Supporting 30% — learn when needed ----------
  {
    id: "fundamentals",
    title: "Software Testing Fundamentals",
    tier: 3,
    essential: false,
    why: "Manual-testing theory (defects, life cycles, test types/levels, ISTQB vocabulary) is assumed baseline knowledge for most readers of this site; valuable as a reference and for interview prep, lower marginal value for someone already testing professionally.",
    understand: ["The defect life cycle and test levels/types", "ISTQB test-case structure"],
    doAction: ["Write a test case in standard ISTQB format"],
    prerequisites: [],
    exercise: "Write 5 test cases for one feature using the ISTQB test-case template.",
    masteryCriteria: "Score 80%+ on the Fundamentals quiz.",
    effortHours: 10,
  },
  {
    id: "linux",
    title: "Linux",
    tier: 3,
    essential: false,
    why: "Needed whenever debugging a CI runner, a container, or a server — frequent enough to keep at Tier 3 rather than defer entirely, but most QA work does not require daily shell depth.",
    understand: ["The shell, files/permissions, processes, and basic networking", "How to read logs and check a service's status"],
    doAction: ["Navigate, inspect processes, and tail logs on a remote Linux host", "Diagnose one failing service from its status and logs"],
    prerequisites: [],
    exercise: "SSH into a Linux VM, find a deliberately misconfigured service, and fix it using only the shell.",
    masteryCriteria: "Score 80%+ on the Linux quiz.",
    effortHours: 12,
  },
  {
    id: "ai-skills",
    title: "AI Skills",
    tier: 3,
    essential: false,
    why: "A broad survey of 20 everyday-to-specialist AI skills (prompting through fine-tuning). Useful breadth, but most of it is general AI literacy rather than QA-specific depth — read for awareness, not mastery.",
    understand: ["What each of the 4 skill tiers unlocks", "When a skill (e.g. fine-tuning, open models) is actually worth reaching for"],
    doAction: ["Use one Tier 1 AI skill (e.g. context engineering) in a real task"],
    prerequisites: [],
    exercise: "Pick 3 skills you don't use yet and apply each once to a real work task.",
    masteryCriteria: "Score 80%+ on the AI Skills quiz.",
    effortHours: 10,
  },
  {
    id: "ai-concepts",
    title: "AI Concepts",
    tier: 3,
    essential: false,
    why: "A conceptual primer (agentic loops, MCP, subagents, gateways, cost, evals, guardrails, observability, harness) that is largely a compact restatement of ai-agents + harness + ai-ml-testing. Good as a fast-reference glossary, not a deep-study target on its own.",
    understand: ["The 9 terms and how they relate to each other"],
    doAction: ["Explain all 9 terms from memory in under 5 minutes"],
    prerequisites: [],
    exercise: "Write a one-paragraph plain-English definition of each of the 9 terms with no notes, then check against the module.",
    masteryCriteria: "Score 80%+ on the AI Concepts quiz.",
    effortHours: 5,
    overlaps: { with: ["ai-agents", "harness", "ai-ml-testing"], note: "ai-concepts is a glossary; use it for quick review, not first-pass learning — read ai-agents/harness/ai-ml-testing for depth." },
  },
  {
    id: "agent-memory",
    title: "Agent Memory",
    tier: 3,
    essential: false,
    why: "The 7 types of agent memory matter for debugging why an agent 'forgot' something, but is a narrower, less frequent concern than the Tier 1 harness/agent topics it extends.",
    understand: ["Working, semantic, episodic, procedural, retrieval, parametric, and prospective memory, and where each lives"],
    doAction: ["Identify which memory type explains a given agent behavior (e.g. forgetting a fact vs. forgetting a preference)"],
    prerequisites: ["ai-agents"],
    exercise: "Given 3 short agent-failure scenarios, label each with the memory type responsible.",
    masteryCriteria: "Score 80%+ on the Agent Memory quiz.",
    effortHours: 5,
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    tier: 3,
    essential: false,
    why: "Docker, Kubernetes, CI/CD, and AWS basics are needed often enough for environment debugging and pipeline work, but are usually learned just-in-time per task rather than studied wholesale upfront.",
    understand: ["Containers vs. images, what Compose/volumes solve", "The shape of a CI/CD pipeline", "Core AWS services a tester touches (EC2, S3, IAM)"],
    doAction: ["Containerize a small app with Docker Compose", "Add one CI/CD stage that runs a test suite"],
    prerequisites: ["linux"],
    exercise: "Containerize a practice app with Docker Compose and add one GitHub Actions job that runs its test suite inside the container.",
    masteryCriteria: "Score 80%+ on the DevOps quiz AND a working Dockerized CI job.",
    effortHours: 20,
  },
  {
    id: "security",
    title: "Security Testing",
    tier: 3,
    essential: false,
    why: "Security testing (web/API/DB flaws, DevSecOps scans, pentest basics) is high value but typically a specialist rotation, not a daily QA task — learn the basics now, go deep only when assigned security work.",
    understand: ["OWASP Top 10 web flaws at a practical level", "What a DevSecOps scan gate blocks in CI"],
    doAction: ["Run Burp Suite or ZAP against a deliberately vulnerable app", "Add one security scan step to a CI pipeline"],
    prerequisites: ["devops"],
    exercise: "Run ZAP against an intentionally vulnerable practice app (e.g. OWASP Juice Shop) and document 3 real findings.",
    masteryCriteria: "Score 80%+ on the Security quiz AND a 3-finding scan report.",
    effortHours: 16,
  },
  {
    id: "k6",
    title: "Performance Testing with k6",
    tier: 3,
    essential: false,
    why: "Performance testing is needed on specific projects/milestones (launches, capacity planning), not continuously, so it is a supporting rather than daily-driver skill for most QA roles.",
    understand: ["VUs, duration, iterations, stages, thresholds, and scenarios", "How to read a k6 results summary"],
    doAction: ["Write a k6 script with checks and thresholds", "Read a results report and identify a threshold breach"],
    prerequisites: [],
    exercise: "Write a k6 script against a practice API with 2 thresholds, and report whether both pass under 50 VUs.",
    masteryCriteria: "Score 80%+ on the k6 quiz AND a passing k6 script with thresholds.",
    effortHours: 10,
  },

  // ---------- Tier 4: Specialization 20% — defer until needed ----------
  {
    id: "system-design",
    title: "System Design (Case Studies)",
    tier: 4,
    essential: false,
    why: "System-design case studies are valuable for interview prep and architectural literacy, but are rarely a tester's day-to-day deliverable — defer until an interview or an architecture review specifically calls for it.",
    understand: ["How one worked case study balances trade-offs end to end"],
    doAction: ["Walk through one case study and state the trade-offs made"],
    prerequisites: ["architecture", "course"],
    exercise: "Pick one case study and present it in 10 minutes, naming every trade-off made.",
    masteryCriteria: "Score 80%+ on the System Design quiz.",
    effortHours: 15,
  },
  {
    id: "architecture",
    title: "System Architecture Foundations",
    tier: 4,
    essential: false,
    why: "Scaling, load balancers, caches, queues, and monitoring are good general engineering literacy and help a tester reason about non-functional risk, but are not the primary lever for AI-ready QA work — defer to when a scaling or reliability question actually arises.",
    understand: ["Vertical vs. horizontal scaling, load balancer types, caching strategies, queues, idempotency"],
    doAction: ["Identify the single point of failure in a simple architecture diagram and propose a fix"],
    prerequisites: [],
    exercise: "Sketch the architecture of a system you test and mark where a cache, a queue, and a load balancer could remove a bottleneck.",
    masteryCriteria: "Score 80%+ on the Architecture quiz.",
    effortHours: 15,
  },
  {
    id: "course",
    title: "System Design Course",
    tier: 4,
    essential: false,
    why: "The deepest, most theory-heavy module (networks, DNS, consistency models, CAP theorem) — excellent background, lowest immediate testing payoff among all 23 topics for someone optimizing for agentic QA skill first.",
    understand: ["OSI/TCP-IP basics, DNS resolution, consistency models, availability strategies"],
    doAction: ["Explain the CAP theorem trade-off for a named real system"],
    prerequisites: [],
    exercise: "Pick a system you use daily and argue which 2 of the 3 CAP properties it actually favors.",
    masteryCriteria: "Score 80%+ on the Course quiz.",
    effortHours: 25,
  },
];

/** Every topic with its priority ratings (priority-data.ts) merged in. */
export const TOPICS: readonly UltralearningTopic[] = BASE_TOPICS.map((t) => ({ ...t, ...PRIORITY_DATA[t.id]! }));

export const TIER_LABELS: Record<Tier, string> = {
  1: "Tier 1 · Critical",
  2: "Tier 2 · Important",
  3: "Tier 3 · Supporting",
  4: "Tier 4 · Specialization",
};

export function topicsByTier(tier: Tier): readonly UltralearningTopic[] {
  return TOPICS.filter((t) => t.tier === tier);
}

export function getTopic(id: TopicId): UltralearningTopic | undefined {
  return TOPICS.find((t) => t.id === id);
}

/** Topic ids in an order where every prerequisite comes before the topic that needs it (best-effort; cycles keep original order). */
export function prerequisiteOrder(): readonly TopicId[] {
  const seen = new Set<TopicId>();
  const order: TopicId[] = [];
  const visit = (id: TopicId, stack: Set<TopicId>) => {
    if (seen.has(id) || stack.has(id)) return;
    const topic = getTopic(id);
    if (!topic) return;
    const nextStack = new Set(stack).add(id);
    for (const dep of topic.prerequisites) visit(dep, nextStack);
    if (!seen.has(id)) {
      seen.add(id);
      order.push(id);
    }
  };
  for (const topic of TOPICS) visit(topic.id, new Set());
  return order;
}
