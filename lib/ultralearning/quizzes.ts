/**
 * The active-recall quiz bank: one short quiz per Tier 1 and Tier 2 topic (12 topics). Questions are
 * grounded in each module's own description/content (lib/<topic>/ui.ts, lib/nav.ts, lib/ai-roadmap)
 * so they test real site content, not invented facts. Scoring feeds lib/ultralearning/mastery.ts.
 */
import type { TopicId } from "./topics.ts";

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: readonly string[];
  /** Index into `choices`. */
  answer: number;
};

export type TopicQuiz = { topicId: TopicId; questions: readonly QuizQuestion[] };

export const QUIZZES: readonly TopicQuiz[] = [
  {
    topicId: "agentic-qa",
    questions: [
      {
        id: "agentic-qa-1",
        prompt: "In the multi-agent QA system this module teaches, what keeps one agent's mistakes from silently reaching production?",
        choices: ["A faster model", "Approval points and a reviewer role with its own context boundary", "Running every agent twice", "Disabling all tools"],
        answer: 1,
      },
      {
        id: "agentic-qa-2",
        prompt: "What is \"blast-radius\" test design primarily about?",
        choices: ["Testing only the changed line of code", "Tracing everything a change can reach, then designing tests around that reach", "Load testing until the server crashes", "Writing test cases in random order"],
        answer: 1,
      },
      {
        id: "agentic-qa-3",
        prompt: "A test charter is most useful when:",
        choices: ["The feature has a complete, unambiguous spec", "There is no full spec and you need to explore and learn hidden business rules", "You only need regression tests", "You are configuring CI/CD"],
        answer: 1,
      },
      {
        id: "agentic-qa-4",
        prompt: "Why connect Claude Code to Jira, a test database, and GitHub via MCP in a QA workspace?",
        choices: ["It is required to install Claude Code", "So the agent can read/act on the project's real systems instead of guesswork", "It replaces the need for test design entirely", "It only affects the UI theme"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "extend",
    questions: [
      {
        id: "extend-1",
        prompt: "A SKILL.md turns a prompt into:",
        choices: ["A one-time chat message", "A reusable, triggerable command with defined steps", "A GitHub Action only", "A database migration"],
        answer: 1,
      },
      {
        id: "extend-2",
        prompt: "Why give a subagent (e.g. qa-agent) a narrowed tool and MCP list?",
        choices: ["To make it slower on purpose", "To scope what it can do and keep its context focused on one role", "Subagents cannot use tools at all", "It is purely cosmetic"],
        answer: 1,
      },
      {
        id: "extend-3",
        prompt: "A hook in Claude Code is best described as:",
        choices: ["A UI theme setting", "Your own code that runs before/after Claude's actions, e.g. to block a protected file", "A kind of MCP server", "A permission mode"],
        answer: 1,
      },
      {
        id: "extend-4",
        prompt: "What does an MCP server let Claude Code do, per this module?",
        choices: ["Change its own model weights", "Connect to external systems and data, e.g. Jira, a test database, GitHub, Playwright", "Run only inside a browser", "Nothing without the internet"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "automate",
    questions: [
      {
        id: "automate-1",
        prompt: "Running Claude Code \"headless\" means:",
        choices: ["Running it with no model at all", "Running it from a script/CI job with no interactive session", "Running two Claude Code sessions at once", "Disabling all permissions"],
        answer: 1,
      },
      {
        id: "automate-2",
        prompt: "The Claude Code GitHub Action, per this module, can:",
        choices: ["Only format code", "Answer @claude in PRs and run a custom test-review step in CI", "Replace GitHub Actions entirely", "Only run on weekends"],
        answer: 1,
      },
      {
        id: "automate-3",
        prompt: "In Playwright Test, a \"web-first assertion\" is one that:",
        choices: ["Always fails until retried manually", "Automatically retries/waits until the condition is true or times out", "Only works on APIs, not the UI", "Requires no locator"],
        answer: 1,
      },
      {
        id: "automate-4",
        prompt: "Playwright MCP, as used in this module, is primarily for:",
        choices: ["Exploring, planning, generating, and healing browser tests with an agent", "Running k6 performance tests", "Managing Docker containers", "Writing SQL migrations"],
        answer: 0,
      },
    ],
  },
  {
    topicId: "ai-ml-testing",
    questions: [
      {
        id: "ai-ml-testing-1",
        prompt: "Promptfoo and DeepEval, as covered here, are mainly used to:",
        choices: ["Deploy models to production", "Run automated evals/assertions against model or prompt outputs", "Replace unit testing frameworks for all code", "Train a new model from scratch"],
        answer: 1,
      },
      {
        id: "ai-ml-testing-2",
        prompt: "Hallucination detection in this module is about:",
        choices: ["Checking model latency only", "Catching confident but false/unsupported model output", "Testing the UI's color contrast", "Measuring token cost"],
        answer: 1,
      },
      {
        id: "ai-ml-testing-3",
        prompt: "Red teaming an AI system, per the OWASP Top 10 for LLMs covered here, focuses on:",
        choices: ["Making the UI prettier", "Deliberately probing for prompt injection and other safety/security failures", "Speeding up inference", "Writing user documentation"],
        answer: 1,
      },
      {
        id: "ai-ml-testing-4",
        prompt: "Testing a RAG system specifically means also testing:",
        choices: ["Only the final chat UI", "Retrieval quality, chunking, and embeddings, not just the generated answer", "Only the vector database's uptime", "Only the model's pricing"],
        answer: 1,
      },
      {
        id: "ai-ml-testing-5",
        prompt: "A CI/CD eval gate, as this module describes it, should:",
        choices: ["Run evals manually once a quarter", "Run eval checks automatically before a merge, to catch quality regressions", "Only check code style", "Be removed once in production"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "harness",
    questions: [
      {
        id: "harness-1",
        prompt: "Which six terms does the Harness module build around?",
        choices: ["Loop, tool calling, context, checkpoints, permissions, guardrails", "Login, logout, cache, queue, thread, lock", "HTML, CSS, JS, JSON, XML, YAML", "CPU, RAM, disk, GPU, network, power"],
        answer: 0,
      },
      {
        id: "harness-2",
        prompt: "A checkpoint in an agent harness exists to:",
        choices: ["Speed up the model", "Save and allow restoring state, e.g. after a crash or for review", "Block all tool calls permanently", "Only log errors"],
        answer: 1,
      },
      {
        id: "harness-3",
        prompt: "Context management/compaction in a harness is needed because:",
        choices: ["The context window is unlimited", "The context window is limited and must be kept useful as a session grows", "Models ignore context entirely", "It only affects image generation"],
        answer: 1,
      },
      {
        id: "harness-4",
        prompt: "Permissions and sandboxing in a harness primarily control:",
        choices: ["The agent's font size", "What the agent is allowed to do and where it can do it safely", "The number of tokens billed", "The UI theme color"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "foundations",
    questions: [
      {
        id: "foundations-1",
        prompt: "The \"agentic loop\" in this module refers to:",
        choices: ["A UI animation", "The cycle of context, decision, tool use, and check that an agent repeats", "A type of regression test", "A Docker command"],
        answer: 1,
      },
      {
        id: "foundations-2",
        prompt: "Equivalence partitioning and boundary value analysis are:",
        choices: ["Performance testing tools", "ISTQB test design techniques for turning requirements into test cases", "Linux commands", "CI/CD stages"],
        answer: 1,
      },
      {
        id: "foundations-3",
        prompt: "This module's principles for testing with Claude Code emphasize:",
        choices: ["Trusting every output with no review", "Specific, checkable prompts and verifying the agent's output", "Avoiding testing altogether", "Only using the largest model always"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "getting-started",
    questions: [
      {
        id: "getting-started-1",
        prompt: "Per this module, the main trade-off between Opus, Sonnet, and Haiku is:",
        choices: ["Only color scheme", "Capability/cost/speed trade-offs for different tasks", "Operating system support", "They are identical in every way"],
        answer: 1,
      },
      {
        id: "getting-started-2",
        prompt: "A permission mode that asks before every action is best for:",
        choices: ["Fully trusted, low-risk repetitive tasks", "Higher-risk or unfamiliar tasks where you want to review each step", "Never being used", "Only production deploys"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "configure",
    questions: [
      {
        id: "configure-1",
        prompt: "CLAUDE.md is primarily used to:",
        choices: ["Store API keys in plaintext", "Teach Claude a project's stack and conventions once, persisting across sessions", "Replace package.json", "Run tests"],
        answer: 1,
      },
      {
        id: "configure-2",
        prompt: "The `.claude` folder and settings.json, per this module, mainly control:",
        choices: ["Browser bookmarks", "Claude Code's configuration and permissions for a project", "The app's CSS", "The database schema"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "case-study",
    questions: [
      {
        id: "case-study-1",
        prompt: "The case study's bug-hunting skill includes a review gate, which:",
        choices: ["Deletes failing tests", "Checks a bug report before it is filed, to catch false positives", "Is only cosmetic", "Runs after every bug is already filed, with no effect"],
        answer: 1,
      },
      {
        id: "case-study-2",
        prompt: "The \"Lessons\" page of the case study is about:",
        choices: ["A new feature request", "Mistakes found later in the workspace setup (MCP names, tool lists, hooks, settings) and their fixes", "A performance benchmark", "A marketing plan"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "ai-agents",
    questions: [
      {
        id: "ai-agents-1",
        prompt: "Put these in the loop's order, per this module: act with tools, build context, stop check, LLM decides.",
        choices: ["Build context → LLM decides → act with tools → stop check", "Stop check → act with tools → build context → LLM decides", "Act with tools → stop check → build context → LLM decides", "LLM decides → stop check → build context → act with tools"],
        answer: 0,
      },
      {
        id: "ai-agents-2",
        prompt: "\"Guardrails\" around an agent's loop exist to:",
        choices: ["Make responses longer", "Constrain what the agent may do or output, for safety", "Increase token cost on purpose", "Replace the stop check"],
        answer: 1,
      },
      {
        id: "ai-agents-3",
        prompt: "What starts an agent run, per this module?",
        choices: ["A trigger", "A random timer only", "The agent's memory alone", "A guardrail"],
        answer: 0,
      },
    ],
  },
  {
    topicId: "ai-engineering",
    questions: [
      {
        id: "ai-engineering-1",
        prompt: "In the RAG pipeline this module teaches, embeddings are used to:",
        choices: ["Compress images", "Represent text so similar meaning can be retrieved by similarity search", "Replace the need for a database", "Only format JSON"],
        answer: 1,
      },
      {
        id: "ai-engineering-2",
        prompt: "\"Context engineering\", per this module, is about:",
        choices: ["Choosing what enters the model's context window and how", "Styling the chat UI", "Picking a cloud region", "Writing unit tests"],
        answer: 0,
      },
      {
        id: "ai-engineering-3",
        prompt: "Model evaluation and guardrails in production are grouped under:",
        choices: ["\"Call a model\" stage only", "\"Quality and safety\" concerns", "Database indexing", "Font selection"],
        answer: 1,
      },
    ],
  },
  {
    topicId: "sdet",
    questions: [
      {
        id: "sdet-1",
        prompt: "In this roadmap, where does Performance Testing with k6 link to?",
        choices: ["The k6 module", "The Security module", "The Linux module", "The Fundamentals module"],
        answer: 0,
      },
      {
        id: "sdet-2",
        prompt: "What does this roadmap recommend learning SQL (MySQL) for?",
        choices: ["Styling pages", "Verifying what an application actually saved, by querying the database directly", "Writing Dockerfiles", "Load balancing"],
        answer: 1,
      },
      {
        id: "sdet-3",
        prompt: "The \"real-project\" step of this roadmap links to:",
        choices: ["The Case Study of the tutorial", "The Security module", "The k6 module home page", "A separate paid course"],
        answer: 0,
      },
    ],
  },
] as const;

export function getQuiz(topicId: TopicId): TopicQuiz | undefined {
  return QUIZZES.find((q) => q.topicId === topicId);
}

/** Score a set of chosen answer-indices (by question id) against a quiz. Returns a 0-100 percent. */
export function scoreQuiz(quiz: TopicQuiz, answers: Readonly<Record<string, number>>): number {
  if (quiz.questions.length === 0) return 0;
  const correct = quiz.questions.filter((q) => answers[q.id] === q.answer).length;
  return Math.round((correct / quiz.questions.length) * 100);
}
