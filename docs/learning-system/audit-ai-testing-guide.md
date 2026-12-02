# Audit: ai-testing-guide — Phase 1 content inventory (Ultralearning redesign)

Source of truth: `lib/<section>/topics.ts` (+ `cases.ts`/`chapters.ts`/`stages.ts`/`roadmaps.ts`), `lib/nav.ts` (Claude Code course), `graphify-out/graph.json` (12,372 nodes / 15,376 edges / 1,384 communities over 1,706 files), and spot-read `content/*.mdx` files (verified voices/sources format, capstone/practice presence). Route list confirmed against `app/(site)/` directory tree.

**Target learner:** advanced AI-ready QA/SDET — agentic AI workflows, Claude Code & AI coding agents, multi-agent QA systems, MCP/skills/hooks/subagents/agent memory, Playwright, API/backend testing, RAG & LLM/agent testing, AI eval & red-teaming, system design, Linux/Docker/CI-CD/cloud. Relevance scores (1-5) below are a first pass against this profile, 5 = core/must-master, 1 = off-profile filler.

## 1. Section inventory (top-level)

| Section | Route | Topics/Lessons | What it actually teaches (verified) | Quizzes/Practice/Walkthroughs |
|---|---|---|---|---|
| Getting Started | `/getting-started/<slug>/` | 3 | Installing and configuring Claude Code (CLI, models, permission modes). | None; reference/how-to pages. |
| Foundations | `/foundations/<slug>/` | 4 | The agentic loop/context window, QA-specific prompting, ISTQB test design with Claude, 8 reliability principles. | None. |
| Configure | `/configure/<slug>/` | 2 | CLAUDE.md/memory and the `.claude/` settings folder. | None. |
| Extend | `/extend/<slug>/` | 5 | Skills/commands, subagents, hooks, MCP servers, plugins — all QA-flavoured. | None. |
| Automate | `/automate/<slug>/` | 3 | Headless/CI runs, the official GitHub Action, Playwright MCP + Playwright Test Agents. | None (how-to pages). |
| Case Study | `/case-study/<slug>/` | 7 | One continuous narrative (dMoney app): bug hunt → PR review → test/retest → k6+Playwright automation → setup lessons learned. | **Yes** — a full worked walkthrough end-to-end. |
| Agentic QA | `/agentic-qa/<slug>/` | 10 | The deepest module: requirements analysis, blast-radius test design, test charters, execution/investigation, a multi-agent QA system, and two Playwright-with-Claude pages. | **Yes** — walkthroughs throughout; closest thing to applied practice in the app. |
| Agent Memory | `/agent-memory/<slug>/` | 7 | The 7 types of agent memory (conceptual, infographic-based). | None. |
| How AI Agents Work | `/ai-agents/<slug>/` | 10 | The mechanics of one agent loop turn (conceptual, infographic-based). | None. |
| AI Concepts | `/ai-concepts/<slug>/` | 9 | Cross-cutting agent infra vocabulary: MCP, subagents, gateways, evals, guardrails, observability, harness. | None. |
| AI Engineering | `/ai-engineering/<slug>/` | 28 | How to *build* production AI systems (prompting → RAG → agents → ops/governance). | None. |
| AI/ML Testing | `/ai-ml-testing/<slug>/` | 47 | How to *test* AI systems: prompt/eval testing, hallucination detection, RAG testing, agent/multi-agent testing, red-teaming, CI for evals; 2 capstones. | **Yes** — 2 capstone build-and-test projects; richest hands-on AI-testing content in the app. |
| AI Skills | `/ai-skills/<slug>/` | 20 | A broad "AI literacy" roadmap — prompting/RAG/agents/evals plus general productivity AI (video, voice, slides, image gen). | None. |
| Architecture | `/architecture/<slug>/` | 20 | Core distributed-systems building blocks (scaling, caching, queues, microservices, observability). | **Yes** — a dedicated Practice Questions page with model answers. |
| System Design Course | `/course/<slug>/` | 55 (40 own + 15 link-outs) | Networking → DB theory → messaging/event-driven patterns → auth → 5 case studies; the broadest system-design syllabus. | None (one page is "how to run a design interview"). |
| DevOps & Cloud | `/devops/<slug>/` | 24 | Git/CI-CD/GitOps, Docker, Kubernetes, cloud concepts + AWS, Terraform/Ansible, monitoring, CNCF survey. | None. |
| AI Harnesses | `/harness/<slug>/` | 6 | The 6 mechanics every agent harness implements (loop, tools, context, checkpoints, permissions, guardrails) — generic, not Claude-Code-specific. | None. |
| k6 | `/k6/<slug>/` | 20 | A full k6 performance-testing course, ending in a worked money-transfer API case study. | Worked case study, no formal quiz. |
| SDET Roadmap | `/sdet/<slug>/` | 20 (9 own + 11 link-outs) | The master roadmap hub for becoming an SDET; owns Postman/JS/TS/SQL/problem-solving/Node/Next.js/Playwright pages, links out for the rest. | None — it is itself the "practice on a real project" index. |
| Security Testing | `/security/<slug>/` | 8 | An 8-module classic pentest course (network scanning, web/API appsec, DevSecOps scanning, cyber law, capstone). | **Yes** — a capstone pentest project. |
| System Design Case Studies | `/system-design/<slug>/` | 15 | "How X works" deep dives on 15 real systems (Kafka, YouTube, WhatsApp, Uber, etc.). | Each page is itself a worked walkthrough. |
| Linux | `/linux/<slug>/` | 12 stages (90 sub-topics) | A full Linux roadmap.sh-style command course; stage pages hold multiple command-sheet cards each. | None (reference cards, not quizzes). |
| AI Roadmap | `/ai-roadmap/<module>/` | 8 roadmaps (meta) | **Not new content** — a sequencing layer that orders existing AI-module pages into guided paths; adds no pages of its own. | N/A |
| Interview | `/interview/` | 1 index page (meta) | **Not new content** — points to 3 existing pages (Fundamentals interview Q&A, Architecture practice questions, Course's interview-intro page). | N/A |
| Contents | `/contents/` | 1 index page (meta) | Full site table of contents. | N/A |
| Dashboard | `/dashboard/` | 1 page (meta) | Client-side reading/bookmark/module-progress tracker (localStorage only, no backend). | N/A — it *is* the progress feature, not lesson content. |

**Totals:** 34 Claude Code course pages + 286 flat-module pages (including Fundamentals' 11 chapters and Linux's 12 stages as page-level units) ≈ **320 addressable lesson/topic pages**, plus 4 meta/navigation-only routes.

## 2. Full topic inventory, grouped by section

#### Claude Code Course — nav groups (`content/<group>/<slug>.mdx`, routes `/<group>/<slug>/`)

**Getting Started** (`/getting-started/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Install Claude Code | `/getting-started/setup/` | Step-by-step setup: subscription, API key, CLI, VSCode extension. | 5/5 |
| Claude Models | `/getting-started/models/` | Opus vs Sonnet vs Haiku — pricing, when to use each model. | 4/5 |
| Permission Modes | `/getting-started/permission-modes/` | How much Claude may do on its own — plan first, ask first, or act at once. | 5/5 |

**Foundations** (`/foundations/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| How Claude Code Works | `/foundations/how-claude-code-works/` | The agentic loop, tools, the context window, compaction, and checkpoints. | 5/5 |
| Prompting for QA | `/foundations/prompting/` | Specific prompts, a check Claude can run, and prompts for QA tasks. | 5/5 |
| Test Design with Claude | `/foundations/test-design/` | Turn requirements into test cases with ISTQB test design techniques. | 5/5 |
| Key Principles | `/foundations/principles/` | Eight principles for reliable testing with Claude Code. | 5/5 |

**Configure** (`/configure/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| CLAUDE.md & Memory | `/configure/claude-md/` | Teach Claude your stack and conventions once — and keep knowledge across sessions. | 5/5 |
| Settings & the .claude Folder | `/configure/settings/` | Inside .claude/ and settings.json — what each file does and where it lives. | 5/5 |

**Extend** (`/extend/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Skills & Commands | `/extend/skills/` | SKILL.md files, example QA skills (find-bug, test-design, explain-code), and built-in commands testers use. | 5/5 |
| Subagents | `/extend/subagents/` | qa-agent and sdet-agent subagents: tool/MCP access, how to call them, and parallel work. | 5/5 |
| Hooks | `/extend/hooks/` | Run your own code before or after Claude's actions — auto-format, block protected files. | 5/5 |
| MCP Servers | `/extend/mcp/` | Connect Claude to Jira, a test database, GitHub, and Playwright through MCP servers. | 5/5 |
| Plugins & Marketplaces | `/extend/plugins/` | Install and share bundles of skills, agents, hooks, and MCP servers. | 4/5 |

**Automate** (`/automate/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Headless & CI | `/automate/headless/` | Run Claude Code in scripts and CI jobs with no interactive session. | 5/5 |
| GitHub Actions | `/automate/github-actions/` | Answer @claude in PRs and run a test-review step in CI with the Claude Code GitHub Action. | 5/5 |
| Browser Testing with Playwright | `/automate/playwright/` | Explore, plan, generate, and heal browser tests with Playwright MCP and the Playwright Test Agents. | 5/5 |

**Case Study** (`/case-study/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| The Practice Project | `/case-study/overview/` | One real QA workspace: the app under test, the Claude Code setup, and the chain from bug hunt to retest. | 5/5 |
| The dMoney Codebase | `/case-study/codebase-tour/` | A tour of the public repository: practice app, ledger, web app, Claude Code layer, class notes. | 4/5 |
| Bug Hunting with a Review Gate | `/case-study/bug-hunt/` | A find-bug skill, a context hook, and a read-only reviewer subagent that gates each bug report. | 5/5 |
| From Issue to Reviewed PR | `/case-study/pr-review/` | Acceptance criteria from an issue, a pr-review skill with a fresh reviewer, and a blast-radius report. | 5/5 |
| Design, Execute, Fix, Retest | `/case-study/test-and-retest/` | Test charters, traceable test cases, a test-executor subagent, and a second PR for the failures. | 5/5 |
| Load and Browser Automation | `/case-study/automation/` | A k6 concurrency test with business limits built in, and Playwright tests with one session per role. | 5/5 |
| What to Fix in the Setup | `/case-study/lessons/` | Mistakes found later in the workspace setup — MCP tool names, tool lists, hooks, settings — and the fixes. | 5/5 |

**Agentic QA** (`/agentic-qa/<slug>/`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Claude for Professional QA | `/agentic-qa/claude-for-qa/` | The agentic loop, the harness, context window, memory, tokens, and safe habits on a real project. | 5/5 |
| QA Workspace & Tooling | `/agentic-qa/qa-workspace/` | The .claude folder, rules, permissions, guardrails, and when to add Superpowers, Context7, graphify, or Serena. | 5/5 |
| Project, Jira, GitHub & MCP Setup | `/agentic-qa/project-setup/` | Run the dMoney practice app and connect Claude to Jira, the test database, and GitHub. | 5/5 |
| Requirement Analysis & Acceptance Criteria | `/agentic-qa/requirements/` | Find ambiguity, missing rules, and risks in a story, and write testable acceptance criteria. | 5/5 |
| Test Design & Blast Radius | `/agentic-qa/blast-radius/` | Trace what a change can break, then design positive/negative/boundary/integration/regression/adversarial tests. | 5/5 |
| Exploring Features with Test Charters | `/agentic-qa/test-charters/` | Explore a feature with no full spec: charters, sessions, expected behavior, hidden business rules. | 5/5 |
| Test Execution & Bug Investigation | `/agentic-qa/test-execution/` | Run tests with an agent in the browser, check API and DB, collect evidence, and report bugs. | 5/5 |
| A Multi-Agent QA System | `/agentic-qa/multi-agent-qa/` | An analyst, a designer, an executor, and a reviewer: roles, context boundaries, escalation, approval points. | 5/5 |
| Playwright Automation with Claude | `/agentic-qa/playwright-with-claude/` | Playwright Test basics — locators, assertions, waits, fixtures — and reviewing code Claude writes. | 5/5 |
| Playwright Framework & the Agentic QA Workflow | `/agentic-qa/playwright-framework/` | A page-object suite, regression runs, failure triage, and bugs filed through an approval step. | 5/5 |

### 2.2 Full topic inventory by flat module

#### Agent Memory (`agent-memory`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Working Memory | `/agent-memory/working-memory/` | What the agent holds right now: the context window of the current task. | 5/5 |
| Semantic Memory | `/agent-memory/semantic-memory/` | Facts the agent keeps about the world, the user, and the project. | 5/5 |
| Episodic Memory | `/agent-memory/episodic-memory/` | Records of past runs that the agent can look back on. | 5/5 |
| Procedural Memory | `/agent-memory/procedural-memory/` | How the agent does things: its instructions, skills, and code. | 5/5 |
| Retrieval Memory | `/agent-memory/retrieval-memory/` | An external store that the agent searches and reads into its context. | 5/5 |
| Parametric Memory | `/agent-memory/parametric-memory/` | The knowledge that training put into the weights of the model. | 5/5 |
| Prospective Memory | `/agent-memory/prospective-memory/` | Remember to do a task later: reminders, schedules, and open tasks. | 5/5 |

#### How AI Agents Work (`ai-agents`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| What an AI Agent Is | `/ai-agents/agent-basics/` | An agent is a model plus a harness that runs a loop. | 5/5 |
| Trigger | `/ai-agents/trigger/` | What starts a run: a user, an event, a schedule, or another agent. | 5/5 |
| Build Context | `/ai-agents/build-context/` | What the harness puts in front of the model on each turn. | 5/5 |
| The LLM Decides | `/ai-agents/llm-decides/` | The model reasons and picks the next action: an answer or a tool call. | 5/5 |
| Act with Tools | `/ai-agents/act-with-tools/` | The harness runs the tool that the model asked for and returns the result. | 5/5 |
| The Stop Check | `/ai-agents/stop-check/` | Answer now or go again: how and when the loop ends. | 5/5 |
| Memory | `/ai-agents/memory/` | Short-term memory is the context window. Long-term memory is a store. | 5/5 |
| Guardrails | `/ai-agents/guardrails/` | Permissions, approval, limits, and retries that wrap every action. | 5/5 |
| Observability and Evals | `/ai-agents/observability-and-evals/` | Traces, logs, cost, and latency, and evals that ask if the output is good. | 5/5 |
| Final Output | `/ai-agents/final-output/` | How a run ends: an answer, an action taken, or a handoff. | 5/5 |

#### AI Concepts (`ai-concepts`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Agentic Loops | `/ai-concepts/agentic-loops/` | An agent gathers context, acts, checks its work, and repeats until a stop rule ends the loop. | 5/5 |
| Model Context Protocol (MCP) | `/ai-concepts/mcp/` | One open protocol that connects an agent to many tools and data sources. | 5/5 |
| Subagents and Multi-Agent Systems | `/ai-concepts/subagents/` | One job per agent, each with its own clean context, and an orchestrator that merges the results. | 5/5 |
| AI Gateways | `/ai-concepts/ai-gateway/` | One control point between your apps and the model providers: auth, routing, fallbacks, budgets, and logs. | 5/5 |
| Inference Economics | `/ai-concepts/inference-economics/` | Price the finished task, not the single call: tokens, caching, batching, and effort. | 5/5 |
| Evals | `/ai-concepts/evals/` | Grade the whole agent run, not just the final answer, with code checks, model judges, and human review. | 5/5 |
| Guardrails | `/ai-concepts/guardrails/` | The model asks; your rules decide. Least privilege, sandboxes, and human approval for risky actions. | 5/5 |
| Observability for AI Agents | `/ai-concepts/observability/` | Trace every step of an agent run, and fix problems with evidence. | 5/5 |
| The Agent Harness | `/ai-concepts/agent-harness/` | Same model, better harness, better agent: context, tools, permissions, sandbox, checks, and recovery. | 5/5 |

#### AI Engineering (`ai-engineering`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Prompt Engineering | `/ai-engineering/prompt-engineering/` | Write clear prompts that give the model the task, the context, and the output format. | 4/5 |
| Calling LLM APIs | `/ai-engineering/calling-llm-apis/` | Send a request to a model API such as Claude, GPT, or Gemini, and read the response. | 4/5 |
| Building Chatbots | `/ai-engineering/building-chatbots/` | Keep the conversation history and send it with each turn. | 4/5 |
| Using LangChain | `/ai-engineering/using-langchain/` | A framework that connects models, prompts, tools, and data sources. | 4/5 |
| RAG Basics | `/ai-engineering/rag-basics/` | Retrieve the right documents and give them to the model, so it answers from your data. | 4/5 |
| AI Agents | `/ai-engineering/ai-agents/` | A model that uses tools in a loop until the task is done. | 4/5 |
| Vector Databases | `/ai-engineering/vector-databases/` | Store embeddings and find the nearest ones to a query. | 4/5 |
| Fine-Tuning Models | `/ai-engineering/fine-tuning/` | Train a model more on your own examples to change its behavior. | 3/5 |
| Data Pipelines | `/ai-engineering/data-pipelines/` | Ingest, clean, chunk, and enrich the data before the model sees it. | 4/5 |
| Retrieval Engineering | `/ai-engineering/retrieval-engineering/` | Hybrid search, reranking, and metadata filters that find the right chunks. | 4/5 |
| Context Engineering | `/ai-engineering/context-engineering/` | Select the right information for the context window at run time. | 4/5 |
| Model Evaluation | `/ai-engineering/model-evaluation/` | Measure quality, accuracy, relevance, and task success with evals. | 4/5 |
| Agent Orchestration | `/ai-engineering/agent-orchestration/` | Tools, workflows, memory, and many agents that work together. | 4/5 |
| Tool Calling | `/ai-engineering/tool-calling/` | Tool schemas, permissions, retries, and validation of the tool input. | 4/5 |
| Structured Outputs | `/ai-engineering/structured-outputs/` | Get reliable JSON that matches a schema, and parse it safely. | 4/5 |
| Guardrails and Safety | `/ai-engineering/guardrails-and-safety/` | Prompt injection, abuse, and the policy controls that stop them. | 4/5 |
| Model Routing | `/ai-engineering/model-routing/` | Choose a model for each request by cost, latency, and capability. | 4/5 |
| Observability | `/ai-engineering/observability/` | Trace prompts, tool calls, tokens, and failures. | 4/5 |
| Latency Optimization | `/ai-engineering/latency-optimization/` | Caching, batching, streaming, and parallel calls. | 3/5 |
| Cost Optimization | `/ai-engineering/cost-optimization/` | Token budgets, smaller models, and smart routing. | 4/5 |
| Reliability Engineering | `/ai-engineering/reliability-engineering/` | Fallbacks, retries, timeouts, and error handling. | 4/5 |
| Security for AI Systems | `/ai-engineering/security/` | Authentication, secrets, permissions, and isolation. | 4/5 |
| AI Infrastructure | `/ai-engineering/ai-infrastructure/` | APIs, containers, Kubernetes, and cloud deployment. | 3/5 |
| CI/CD for AI | `/ai-engineering/ci-cd-for-ai/` | Test prompts, workflows, and models before each deployment. | 4/5 |
| Production Monitoring | `/ai-engineering/production-monitoring/` | Drift, quality loss, usage, and incidents in production. | 4/5 |
| Human-in-the-Loop | `/ai-engineering/human-in-the-loop/` | Approvals, escalation, and review workflows. | 4/5 |
| Data Governance | `/ai-engineering/data-governance/` | Privacy, retention, access, and audit trails. | 4/5 |
| System Design for AI | `/ai-engineering/system-design/` | Put the parts together into an AI system that scales. | 4/5 |

#### AI/ML Testing (`ai-ml-testing`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| AI and ML for Testers | `/ai-ml-testing/ai-ml-for-testers/` | What changes when the thing under test is a model: the three kinds of learning, where a model fits in a product, and why testing it needs different checks. | 5/5 |
| Tokens, Probabilities, and Temperature | `/ai-ml-testing/llm-tokens-temperature/` | How an LLM turns text into tokens, what temperature actually changes, and how the two decide what a tester sees. | 5/5 |
| AI Application Architectures | `/ai-ml-testing/ai-application-architecture/` | Map an AI feature into its layers, find the test point at each one, and know when to reach for fine-tuning, RAG, or a better prompt. | 5/5 |
| Prompt Engineering Fundamentals | `/ai-ml-testing/prompt-engineering-basics/` | How to write a prompt that works: the parts, the few-shot examples, chain of thought, and why a non-English prompt breaks more often. | 5/5 |
| Prompt Testing | `/ai-ml-testing/prompt-testing/` | Break a working prompt on purpose: edge cases, ambiguity, adversarial inputs, and how to document what you found. | 5/5 |
| Structured Outputs and Validation | `/ai-ml-testing/structured-outputs/` | Test JSON mode, function calling, and tool use: the schema check, the field that hallucinates, and the schema the model keeps breaking. | 5/5 |
| Your First Eval with Promptfoo | `/ai-ml-testing/promptfoo-first-eval/` | Set up Promptfoo, write a YAML config, define test cases, run the eval, and read the result. | 5/5 |
| Advanced Assertions and LLM-as-Judge | `/ai-ml-testing/promptfoo-assertions/` | The assertion types that carry a quality suite: regex, semantic similarity, llm-rubric, and how to keep a judge from drifting. | 5/5 |
| DeepEval: Pytest for LLMs | `/ai-ml-testing/deepeval-pytest/` | Write LLM tests as Pytest functions with DeepEval metrics, run them, and read the Confident AI dashboard. | 5/5 |
| Hallucination Detection | `/ai-ml-testing/hallucination-detection/` | Build a hallucination test suite: factual accuracy, grounding checks, cross-reference validation, and the temperature effect. | 5/5 |
| Model Comparison and Regression Testing | `/ai-ml-testing/model-comparison-regression/` | Build a golden dataset, run it across several models, track scores over time, and catch what a model upgrade silently broke. | 5/5 |
| RAG Testing Fundamentals | `/ai-ml-testing/rag-testing-basics/` | Test a RAG pipeline end to end: retrieval quality, precision and recall, end-to-end faithfulness, and the four failure modes. | 5/5 |
| Testing LLM APIs | `/ai-ml-testing/llm-api-testing/` | Test OpenAI, Anthropic, and Gemini endpoints: the request shape, the errors, the rate limits, the streaming, and the response times. | 5/5 |
| Chatbot UI Testing with Playwright | `/ai-ml-testing/chatbot-ui-testing/` | Test the chat interface: sending, streaming, history, the empty state, and the long input that breaks the layout. | 5/5 |
| Testing LangChain Chains | `/ai-ml-testing/langchain-testing/` | Test a LangChain chain component by component and end to end, and use LangSmith traces to see which step failed. | 5/5 |
| Testing LangGraph Agents | `/ai-ml-testing/langgraph-agent-testing/` | Test a multi-step agent: the decision at each node, the tool it picks, the arguments it passes, loop detection, and error recovery. | 5/5 |
| OWASP Top 10 for LLMs | `/ai-ml-testing/owasp-llm-risks/` | Walk through the ten risks, what each one looks like, and how to test for it: prompt injection, data leakage, and the rest. | 5/5 |
| Red Teaming with Promptfoo and Giskard | `/ai-ml-testing/red-teaming/` | Run automated attack probes against a chatbot, map the findings to OWASP, and compare what two different tools catch. | 5/5 |
| Guardrails, Output Validation, and Bias Testing | `/ai-ml-testing/guardrails-bias/` | Implement output validation with Guardrails AI, safety filtering with NeMo, and test for bias, toxicity, and data leakage. | 5/5 |
| AI Test Strategy and Planning | `/ai-ml-testing/ai-test-strategy/` | Write a test plan for an AI feature: the scope, the test types, the tools, the metrics, and the risk assessment, before anything breaks. | 5/5 |
| AI Quality Metrics and Reporting | `/ai-ml-testing/ai-quality-metrics/` | Build a quality dashboard from eval results: hallucination rate, faithfulness, latency P95, and cost per session, in a report a non-tester can read. | 5/5 |
| AI Observability and Production Monitoring | `/ai-ml-testing/ai-observability/` | Set up tracing with Arize Phoenix and LangFuse, and know why a clean eval run does not mean a clean production system. | 5/5 |
| Capstone Project Setup: Build the AI App to Test | `/ai-ml-testing/capstone-project-setup/` | Build a customer support RAG chatbot with LangChain and ChromaDB, loaded with FAQ documents and deployed as an API, as the target for the rest of the capstone. | 5/5 |
| Capstone Test Pipeline: Eval, Red Team, and UI, Together | `/ai-ml-testing/capstone-test-pipeline/` | Write the full test suite for the capstone app: a Promptfoo eval, DeepEval hallucination tests, red teaming, a Giskard scan, and Playwright UI tests, traced with LangFuse. | 5/5 |
| CI/CD Integration and Capstone Presentation | `/ai-ml-testing/capstone-cicd-presentation/` | Put the capstone's test pipeline into GitHub Actions on every pull request, build a quality dashboard, and present the results. | 5/5 |
| AI Testing Career Kit: Resume, Portfolio, and Interviews | `/ai-ml-testing/ai-testing-career-kit/` | Turn the capstone into a resume line, a portfolio, and interview practice: what to highlight, and where to go deeper on general interview prep. | 5/5 |
| Advanced RAG Failure Modes | `/ai-ml-testing/advanced-rag-failures/` | Break a RAG system on purpose: contradictory documents, duplicates, multi-hop questions, stale content, and cross-language retrieval. | 5/5 |
| Chunking and Embedding Strategy Testing | `/ai-ml-testing/chunking-embedding-testing/` | Test the choices that decide retrieval quality before it starts: chunk size, overlap, and which embedding model you use. | 5/5 |
| RAG Test Automation at Scale: Synthetic Data and Regression | `/ai-ml-testing/rag-synthetic-regression/` | Auto-generate hundreds of RAG test questions with Giskard RAGET, build a regression suite that runs on every knowledge base update, and gate the deploy on it. | 5/5 |
| Vector Database Fundamentals | `/ai-ml-testing/vector-db-basics/` | Set up ChromaDB and Qdrant, ingest documents, query with different similarity metrics, and know what the database actually does. | 5/5 |
| Vector Database Quality and Performance | `/ai-ml-testing/vector-db-quality-performance/` | Test retrieval accuracy at scale and the performance envelope: duplicates, load, index rebuilds, and drift. | 5/5 |
| Multi-Turn Conversation Testing | `/ai-ml-testing/multi-turn-testing/` | Test a chatbot that remembers: context retention across turns, topic switching, contradictions, and conversation reset. | 5/5 |
| Virtual Assistant Testing | `/ai-ml-testing/virtual-assistant-testing/` | Test intent classification, the fallback path, and the human handoff: the three places a virtual assistant breaks. | 5/5 |
| Agent Architecture: What You Are Testing | `/ai-ml-testing/agent-architecture/` | Map an agent's decision tree before you test it: the nodes, the tools, the state, and where the test points are. | 5/5 |
| Agent Decision Testing | `/ai-ml-testing/agent-decision-testing/` | Test the two decisions an agent makes: which tool to call, and what to pass to it. The second one breaks more often. | 5/5 |
| Multi-Agent Systems Testing | `/ai-ml-testing/multi-agent-testing/` | Test a team of agents: the handoff between them, the collaboration, the failure cascade, and the cost of the whole chain. | 5/5 |
| Multi-Modal Model Testing | `/ai-ml-testing/multimodal-testing/` | Test a model that reads images and documents: OCR accuracy, field extraction, chart reading, and the hallucinations that come with pixels. | 3/5 |
| Fine-Tuned Model Testing | `/ai-ml-testing/finetuned-model-testing/` | Test a fine-tuned model: did the task improve, what did it forget, and how do you compare it with the base model? | 3/5 |
| Synthetic Data Generation with DSPy | `/ai-ml-testing/synthetic-data-dspy/` | Generate test questions from your own knowledge base, verify the answers, and turn the result into a golden dataset. | 3/5 |
| Production Observability | `/ai-ml-testing/production-observability/` | Instrument a live RAG app, build the alerts that matter, and catch model drift, hallucination spikes, and silent model updates. | 5/5 |
| Model Drift and A/B Testing | `/ai-ml-testing/model-drift-ab-testing/` | Detect drift, compare two models in production safely, and know when a difference is real rather than noise. | 5/5 |
| Load Testing AI Systems | `/ai-ml-testing/ai-load-testing/` | Load test an LLM endpoint: throughput, time to first token, tokens per second, rate limits, and the quality cost of load. | 5/5 |
| CI/CD Eval Pipelines | `/ai-ml-testing/cicd-eval-pipelines/` | Put the evals in the pipeline: a quality gate that blocks the merge, a cost gate, and the PR report that shows the numbers. | 5/5 |
| Advanced Capstone Setup: A Production RAG Application with an Agent Layer | `/ai-ml-testing/advanced-capstone-setup/` | Build a multi-source RAG application with an agent that can search docs, check order status, and escalate to a human, deployed with conversation history. | 5/5 |
| Advanced Capstone: A Comprehensive Test Suite | `/ai-ml-testing/advanced-capstone-test-suite/` | Build RAG eval with Ragas (50+ cases across four metrics), agent decision tests, multi-turn conversation tests, a DSPy-generated dataset, and a Giskard red team run. | 5/5 |
| Advanced Capstone: Production Pipeline and Monitoring | `/ai-ml-testing/advanced-capstone-pipeline/` | Wire the test suite into a CI/CD quality gate, deploy LangFuse tracing and Arize Phoenix continuous evaluation, and build cost monitoring and an A/B framework. | 5/5 |
| Advanced Capstone Presentation: Demo Day | `/ai-ml-testing/advanced-capstone-presentation/` | Present the complete project to the cohort and guest reviewers: architecture, test strategy, results, vulnerabilities, metrics, and the CI/CD pipeline, then a peer review. | 5/5 |

#### AI Skills (`ai-skills`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Prompting | `/ai-skills/prompting/` | Write clear briefs so that the model gives better output. | 5/5 |
| Context Engineering | `/ai-skills/context-engineering/` | Give the model the right background once, so that every answer uses it. | 5/5 |
| AI Research | `/ai-skills/ai-research/` | Use AI search and deep research tools, and check what they cite. | 4/5 |
| Workflow Automation | `/ai-skills/workflow-automation/` | Connect apps and AI steps into a workflow that runs without you. | 3/5 |
| AI Agents | `/ai-skills/ai-agents/` | Let a model use tools in a loop to finish one task. | 5/5 |
| Your Own Data (RAG) | `/ai-skills/rag/` | Make the model answer from your own documents with retrieval. | 5/5 |
| Data Enrichment at Scale | `/ai-skills/data-enrichment/` | Add data to many records at a time with AI and data providers. | 2/5 |
| Vibe Coding | `/ai-skills/vibe-coding/` | Build small tools by describing them to an AI coding tool. | 4/5 |
| MCP Connectors | `/ai-skills/mcp-connectors/` | Connect an AI app to your tools and data with the Model Context Protocol. | 5/5 |
| Checking AI Quality (Evals) | `/ai-skills/ai-evals/` | Test AI output with a fixed set of real cases before you ship it. | 5/5 |
| Meeting Intelligence | `/ai-skills/meeting-intelligence/` | Record, transcribe, and summarize meetings, and find patterns in them. | 2/5 |
| AI Data Analysis | `/ai-skills/ai-data-analysis/` | Ask questions of a data file in plain words, and check one number by hand. | 2/5 |
| AI Video | `/ai-skills/ai-video/` | Edit and make video with AI tools. | 1/5 |
| Voice and Avatars | `/ai-skills/voice-and-avatars/` | Make AI voices and video avatars, and always tell people that they are AI. | 1/5 |
| Decks and Design | `/ai-skills/decks-and-design/` | Let AI make a first draft of slides and designs, and keep the story yours. | 2/5 |
| AI Governance | `/ai-skills/ai-governance/` | Set the rules for AI use: data, access, and records. | 4/5 |
| Fine-Tuning | `/ai-skills/fine-tuning/` | Train a model further on your own labeled examples, and know when not to. | 3/5 |
| Open Models | `/ai-skills/open-models/` | Run an open-weight model on your own machines when data rules require it. | 3/5 |
| Voice Agents | `/ai-skills/voice-agents/` | AI agents that talk with people on the phone or in an app. | 2/5 |
| Image Generation | `/ai-skills/image-generation/` | Make images from text, and know the limits. | 1/5 |

#### System Design Architecture (`architecture`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Why System Design Matters | `/architecture/why-system-design/` | A feature that works is not yet a system that survives real traffic and failures. | 4/5 |
| Functional and Non-functional Requirements | `/architecture/requirements/` | What the system does, and how well it must do it. | 4/5 |
| Single Server Architecture | `/architecture/single-server/` | Everything on one machine: cheap and simple, until it is not. | 4/5 |
| Vertical Scaling | `/architecture/vertical-scaling/` | Make one server bigger: more CPU, more RAM, a faster disk. | 4/5 |
| Horizontal Scaling | `/architecture/horizontal-scaling/` | Add more servers and share the traffic between them. | 4/5 |
| Load Balancer | `/architecture/load-balancer/` | The front door that sends each request to a healthy server. | 4/5 |
| Stateless Service | `/architecture/stateless-service/` | Keep sessions and files outside the app server, so any server can answer. | 4/5 |
| File Storage and Object Storage | `/architecture/object-storage/` | Where uploaded files live when there is more than one server. | 4/5 |
| CDN for Static Content | `/architecture/cdn/` | Serve images, videos, and scripts from a place near the user. | 4/5 |
| Basic Cloud Architecture | `/architecture/cloud-architecture/` | Managed services that work together: compute, database, storage, and monitoring. | 4/5 |
| Database Replication and Read/Write Splitting | `/architecture/database-replication/` | Copies of the database share the reads. Watch out for stale data. | 4/5 |
| Caching with Redis | `/architecture/caching/` | Keep often-read data in fast memory, and know when to throw it away. | 4/5 |
| Distributed Cache | `/architecture/distributed-cache/` | One shared cache for all servers: sessions, OTPs, counters, and locks. | 4/5 |
| Rate Limiting | `/architecture/rate-limiting/` | Limit how many requests a user can send, and answer 429 when it is too many. | 4/5 |
| Message Queue and Async Processing | `/architecture/message-queue/` | Let background workers do slow jobs, so the user does not wait. | 4/5 |
| Idempotency | `/architecture/idempotency/` | The same request two times must not charge or enroll two times. | 4/5 |
| API Gateway | `/architecture/api-gateway/` | One entry point for all clients: routing, auth, and limits in one place. | 4/5 |
| Monolith, Modular Monolith, and Microservices | `/architecture/monolith-microservices/` | One app, one app with clear modules, or many small services. | 4/5 |
| Monitoring and Observability | `/architecture/observability/` | Logs, metrics, and traces: know that it broke, and find out why. | 4/5 |
| Practice Questions | `/architecture/practice/` | 30 questions with model answers. Tick each one when you can answer it. | 4/5 |

#### System Design Course (`course`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| What Is System Design? | `/course/intro/` *(link-out, no own page)* | What system design is, and why a tester should care. | 3/5 |
| IP Addresses | `/course/ip/` | How every device on a network gets an address, in IPv4 and IPv6. | 3/5 |
| The OSI Model | `/course/osi/` | Seven layers that name where a network problem lives. | 3/5 |
| TCP and UDP | `/course/tcp-udp/` | Reliable ordered delivery, or fast delivery with no promise. | 3/5 |
| DNS | `/course/dns/` | How a name like example.com becomes an IP address. | 3/5 |
| Load Balancing | `/course/load-balancing/` *(link-out, no own page)* | Share traffic between servers and skip the broken ones. | 3/5 |
| Clustering | `/course/clustering/` | Many machines that act as one system and replace each other. | 3/5 |
| Caching | `/course/caching/` *(link-out, no own page)* | Keep a copy close so the next read is fast. | 3/5 |
| CDN | `/course/cdn/` *(link-out, no own page)* | Serve static files from a server near the user. | 3/5 |
| Forward and Reverse Proxies | `/course/proxy/` | A middleman for requests: on the client side or the server side. | 3/5 |
| Availability | `/course/availability/` | How much of the time a system works, and how to measure it. | 3/5 |
| Scalability | `/course/scalability/` *(link-out, no own page)* | Grow with the load: bigger servers or more servers. | 3/5 |
| Storage | `/course/storage/` *(link-out, no own page)* | Files, blocks, and objects: where data lives. | 3/5 |
| Databases and DBMS | `/course/database/` | What a database and a DBMS are, and what they do for an app. | 3/5 |
| SQL Databases | `/course/sql/` | Tables, rows, keys, and the SQL language. | 3/5 |
| NoSQL Databases | `/course/nosql/` | Documents, key-value, wide-column, and graph stores. | 3/5 |
| SQL vs NoSQL | `/course/sql-vs-nosql/` | How to choose: data shape, consistency, and scale. | 3/5 |
| Database Replication | `/course/replication/` *(link-out, no own page)* | Copies of the data on more than one server. | 3/5 |
| Indexes | `/course/indexes/` | A lookup structure that makes reads fast and writes slower. | 3/5 |
| Normalization and Denormalization | `/course/normalization/` | Split data to avoid copies, or copy it on purpose for speed. | 3/5 |
| ACID and BASE | `/course/acid-base/` | Strict transactions, or availability with eventual consistency. | 3/5 |
| The CAP Theorem | `/course/cap-theorem/` | During a network split, choose consistency or availability. | 3/5 |
| The PACELC Theorem | `/course/pacelc/` | CAP, plus the latency trade-off when there is no split. | 3/5 |
| Transactions | `/course/transactions/` | A group of changes that all happen or none happen. | 3/5 |
| Distributed Transactions | `/course/distributed-transactions/` | One change across many databases: two-phase commit and sagas. | 3/5 |
| Sharding | `/course/sharding/` | Split one big data set across many databases. | 3/5 |
| Consistent Hashing | `/course/consistent-hashing/` | Spread keys over servers so few keys move when servers change. | 3/5 |
| Database Federation | `/course/database-federation/` | Give each part of the app its own database. | 3/5 |
| N-tier Architecture | `/course/n-tier/` | Split an app into layers, each on its own tier. | 3/5 |
| Message Brokers and Queues | `/course/message-brokers/` *(link-out, no own page)* | A middleman that holds messages until a consumer takes them. | 3/5 |
| Publish-Subscribe | `/course/pub-sub/` | Send one event to every subscriber that wants it. | 3/5 |
| Enterprise Service Bus | `/course/esb/` | A central bus that connects and translates between services. | 3/5 |
| Monoliths and Microservices | `/course/monoliths-microservices/` *(link-out, no own page)* | One deployable unit, or many small services. | 3/5 |
| Event-Driven Architecture | `/course/event-driven-architecture/` | Services that react to events instead of calling each other. | 3/5 |
| Event Sourcing | `/course/event-sourcing/` | Store every change as an event, and rebuild state from them. | 3/5 |
| CQRS | `/course/cqrs/` | Separate models for writes and for reads. | 3/5 |
| API Gateway | `/course/api-gateway/` *(link-out, no own page)* | One front door for many backend services. | 3/5 |
| REST, GraphQL, and gRPC | `/course/rest-graphql-grpc/` | Three ways for clients and services to talk. | 3/5 |
| Long Polling, WebSockets, and SSE | `/course/long-polling-ws-sse/` | Three ways for a server to push updates to a client. | 3/5 |
| Geohashing and Quadtrees | `/course/geohashing/` | Turn a location into a short code, and split a map into tiles. | 3/5 |
| Circuit Breaker | `/course/circuit-breaker/` | Stop calling a failing service, and try again later. | 3/5 |
| Rate Limiting | `/course/rate-limiting/` *(link-out, no own page)* | Cap how many requests a client can send. | 3/5 |
| Service Discovery | `/course/service-discovery/` | Find where a service runs when its address changes. | 3/5 |
| SLA, SLO, and SLI | `/course/sla-slo-sli/` | Measure reliability, set a target, and promise it to customers. | 3/5 |
| Disaster Recovery | `/course/disaster-recovery/` | Get a system back after a big failure: RTO and RPO. | 3/5 |
| VMs and Containers | `/course/vm-containers/` | Two ways to package and isolate software. | 3/5 |
| OAuth 2.0 and OpenID Connect | `/course/oauth-oidc/` | Give an app limited access, and prove who the user is. | 3/5 |
| Single Sign-On | `/course/sso/` | Log in one time and use many apps. | 3/5 |
| SSL, TLS, and mTLS | `/course/ssl-tls-mtls/` | Encrypt traffic and prove who is on each end. | 3/5 |
| System Design Interviews | `/course/interview-intro/` | What a system design interview asks, and how to work through one. | 3/5 |
| URL Shortener | `/course/url-shortener/` *(link-out, no own page)* | Turn a long link into a short one, at scale. | 3/5 |
| WhatsApp | `/course/whatsapp/` *(link-out, no own page)* | Deliver chat messages to billions of phones. | 3/5 |
| Twitter | `/course/twitter/` *(link-out, no own page)* | Build a home timeline from the accounts a user follows. | 3/5 |
| Netflix | `/course/netflix/` | Stream video worldwide from caches near the viewer. | 3/5 |
| Uber | `/course/uber/` *(link-out, no own page)* | Estimate when a ride will arrive. | 3/5 |

#### DevOps & Cloud (`devops`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| What Is DevOps? | `/devops/what-is-devops/` | What DevOps is, its practices, the five DORA metrics, and where a tester works in a DevOps team. | 4/5 |
| Git Basics | `/devops/git-basics/` | Snapshots, the three states, branches, merges and conflicts, remotes, and how a tester tests a pull request. | 4/5 |
| Git Workflows | `/devops/git-workflows/` | Branches by stability, rebase and cherry-pick, stash and worktrees, and git bisect to find the commit that broke a test. | 4/5 |
| CI/CD Pipelines | `/devops/ci-cd/` | CI, continuous delivery, and continuous deployment, the parts of a pipeline, and your tests in GitHub Actions and Jenkins. | 5/5 |
| GitOps | `/devops/gitops/` | The four OpenGitOps principles, how Argo CD and Flux sync a cluster to Git, and smoke tests that run after each sync. | 4/5 |
| Docker Basics | `/devops/docker-basics/` | Containers, images, and registries, how the Docker client and daemon run a container, and the first commands that a tester uses. | 5/5 |
| Docker Images and Compose | `/devops/docker-images-compose/` | How a Dockerfile builds an image, how the build cache works, and how Docker Compose starts a whole test environment from one file, with Bake for builds. | 5/5 |
| Docker in Practice | `/devops/docker-in-practice/` | Volumes, bind mounts, and tmpfs for test data, networks where containers find each other by name, and the commands to look into a container and clean up. | 5/5 |
| Kubernetes Basics | `/devops/kubernetes-basics/` | Pods, ReplicaSets, and Deployments, how Kubernetes keeps the state that you ask for, and how to watch, break, and roll back a rollout on a local kind cluster. | 4/5 |
| Kubernetes Architecture | `/devops/kubernetes-architecture/` | The control plane, the nodes, and etcd, how the scheduler and the kubelet place and run Pods, how custom resources and Operators extend the API, and how a tester checks each part on a local kind cluster. | 4/5 |
| Kubernetes Networking and Storage | `/devops/kubernetes-networking-storage/` | Services, DNS names, and EndpointSlices, how traffic reaches a Pod from inside and outside the cluster, how persistent volumes outlive a Pod, and how a tester checks each part on a local kind cluster. | 4/5 |
| Kubernetes Operations | `/devops/kubernetes-operations/` | Liveness and readiness probes, memory and CPU requests and limits, Jobs that run a task to the end, and the HorizontalPodAutoscaler, with a tester's practice run of each on a local kind cluster. | 4/5 |
| Kubernetes Security and Troubleshooting | `/devops/kubernetes-security-troubleshooting/` | Kubernetes Secrets, RBAC, Pod Security admission, and NetworkPolicy, and the commands that show why a Pod fails, with a tester's practice run of each on a local kind cluster. | 4/5 |
| Cloud Concepts | `/devops/cloud-concepts/` | What cloud computing is, how AWS splits the work between itself and you, what AWS says about testing in the cloud, and the twelve-factor app, with a tester's practice run of a tiny app on your own machine. | 4/5 |
| AWS Compute and Storage | `/devops/aws-compute-storage/` | EC2 instances and the states that are billed, EBS volumes and snapshots, and S3 buckets with versioning, lifecycle rules, Block Public Access, and presigned URLs, with an offline practice run of the AWS CLI and a read-along of AWS's own tutorials. | 4/5 |
| AWS Networking and Delivery | `/devops/aws-networking/` | VPCs, subnets, route tables, gateways, security groups, and network ACLs, then Elastic Load Balancing, Route 53, and CloudFront, with a practice run of IP range checks in Python and AWS CLI templates on your own machine, and a read-along of AWS's own tutorials. | 4/5 |
| AWS Identity and Security | `/devops/aws-identity-security/` | IAM identities, credentials, and policies and how AWS decides a request, then AWS KMS keys and AWS Secrets Manager secrets, with a practice run of two models and AWS CLI templates on your own machine, and a read-along of AWS's own pages. | 4/5 |
| AWS Databases and Serverless | `/devops/aws-data-serverless/` | AWS Lambda functions, Amazon DynamoDB tables, Amazon Athena queries, and AWS Step Functions workflows, with a practice run on your own machine (the example function of AWS Lambda under unittest, the DynamoDB tutorial on DynamoDB Local, and two small models) and a read-along of AWS's own tutorials. | 4/5 |
| Terraform and Infrastructure as Code | `/devops/terraform-iac/` | Terraform's write, plan, and apply workflow, providers, state, and tests, then Packer machine images and Crossplane compositions, with a practice run on your own machine (Terraform with local files, a Packer build of a Docker image, and the Crossplane CLI) and no cloud account. | 3/5 |
| Ansible | `/devops/ansible/` | Ansible's inventory, playbooks, modules, handlers, check mode, and vault, with a practice run on your own machine (two playbooks against localhost, tests with the assert module, ansible-lint, and Ansible Vault) and no remote host. | 3/5 |
| Monitoring and Observability | `/devops/monitoring-observability/` | Observability and its three signals, Prometheus (metrics, PromQL, rules, and promtool tests), Alertmanager, Loki, and the trace context of OpenTelemetry, with a practice run on your own machine (a small web app, alerts that fire, log queries, and a trace header) and no cloud account. | 4/5 |
| CNCF Projects: Build and Deliver | `/devops/cncf-build-deliver/` | The CNCF and three of its projects for building and delivering software: Helm charts, the Backstage software catalog, and Cloud Native Buildpacks, with a practice run on your own machine (a chart that is linted, rendered, and tested, catalog files that are validated, and a buildpack that builds an image) and no cluster or cloud account. | 2/5 |
| CNCF Projects: Runtime, Scheduling, and Data | `/devops/cncf-runtime-data/` | The CNCF and two of its projects, containerd and Rook, with a practice run on your own machine (containerd started as a normal user, its content store and namespaces explored, the Rook charts rendered, and a short-lived kind cluster used to watch the scheduler and to check Rook custom resources against their schema) and no cloud account. | 2/5 |
| CNCF Projects: Networking, Security, and Observability | `/devops/cncf-network-security-observability/` | The CNCF and three of its projects, Istio, Falco, and the Open Policy Agent, with Gatekeeper, and a practice run on your own machine (the Istio configuration checked offline, policies written and tested with OPA and Gatekeeper, and Falco rules validated and run over Kubernetes audit events) with no cluster, no root rights, and no cloud account. | 2/5 |

#### AI Harnesses (`harness`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Agent Loop | `/harness/agent-loop/` | The harness calls the model, runs the tools it asks for, and returns the results until the task is done. | 5/5 |
| Tool Calling | `/harness/tool-calling/` | The model asks for an action by tool name and arguments. The harness checks it, runs it, and returns the result. | 5/5 |
| Context Management | `/harness/context-management/` | What the model sees in each step, and what the harness does when the context window fills up. | 5/5 |
| Checkpointing | `/harness/checkpointing/` | Save the state of the work outside the model, so the agent can rewind or resume after an interruption. | 5/5 |
| Permissions and Sandboxing | `/harness/permissions-and-sandboxing/` | Which tools, files, and actions the agent can use, and where its commands run. | 5/5 |
| Guardrails | `/harness/guardrails/` | Checks on inputs, outputs, and tool calls, and a pause for human approval before a risky action. | 5/5 |

#### k6 Performance Testing (`k6`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| What Is Performance Testing? | `/k6/what-is-performance-testing/` | What performance testing is, and why a tester should do it. | 5/5 |
| Types of Performance Testing | `/k6/performance-test-types/` | Capacity, load, stress, volume, spike, and soak tests, and when to use each. | 5/5 |
| Choosing a Performance Testing Tool | `/k6/choosing-a-tool/` | How to pick a load testing tool by elimination. | 5/5 |
| What Is k6? | `/k6/what-is-k6/` | An open-source load testing tool where you write the test as JavaScript. | 5/5 |
| Install k6 and Run Your First Script | `/k6/install-and-first-script/` | Install k6, run a small script, and read the first output. | 5/5 |
| Reading the k6 Results | `/k6/reading-results/` | The built-in metrics, p95 and p99, and a checklist to read a result. | 5/5 |
| The k6 Test Lifecycle | `/k6/test-lifecycle/` | The four stages of a k6 script: init, setup, VU code, and teardown. | 5/5 |
| VUs, Duration, and Iterations | `/k6/vus-duration-iterations/` | How virtual users, test time, and iteration count set the load. | 5/5 |
| Stages and Checks | `/k6/stages-and-checks/` | Change the load over time with stages, and verify each response with checks. | 5/5 |
| Thresholds | `/k6/thresholds/` | Pass or fail a test with limits on the metrics. | 5/5 |
| Scenarios and Executors | `/k6/scenarios-and-executors/` | Model a real traffic mix with scenarios and choose an executor for each. | 5/5 |
| Tags and Groups | `/k6/tags-and-groups/` | Label requests so that you can split the results. | 5/5 |
| POST Requests and API Flows | `/k6/api-flows/` | Log in, then pass the token to the next request. | 5/5 |
| Environment Variables and Test Data | `/k6/env-and-data/` | Pass settings with __ENV and load test data from a CSV file. | 5/5 |
| Custom Metrics | `/k6/custom-metrics/` | Add your own Counter, Gauge, Rate, and Trend metrics. | 5/5 |
| Reports and the Web Dashboard | `/k6/reports-and-dashboard/` | Get a summary, a JSON file, or a web dashboard from a run. | 5/5 |
| Live Results with InfluxDB and Grafana | `/k6/influxdb-and-grafana/` | Send k6 metrics to InfluxDB and watch them in a Grafana dashboard. | 5/5 |
| Smoke, Load, Stress, Spike, Soak, and Breakpoint Tests | `/k6/k6-test-types/` | One k6 script for each type of test. | 5/5 |
| k6 in CI | `/k6/k6-in-ci/` | Run k6 in GitHub Actions and fail the job when a threshold fails. | 5/5 |
| Case Study: Testing a Money-Transfer API | `/k6/case-study/` | Walk through a real k6 project: 13 scenarios, thresholds for each API, and a deadlock that the test found. | 5/5 |

#### SDET Roadmap (`sdet`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Manual Testing | `/sdet/manual-testing/` *(link-out, no own page)* | Testing basics, defects, the life cycles, test types and levels, test techniques, test cases, and bugs: the Fundamentals module. | 4/5 |
| API Testing with Postman | `/sdet/api-testing-postman/` | Send requests, read the responses, write checks in Postman, and run a collection from the command line. | 5/5 |
| JavaScript for Testers | `/sdet/javascript/` | Values, functions, arrays, objects, JSON, errors, and async code: the JavaScript that test scripts use. | 4/5 |
| TypeScript for Testers | `/sdet/typescript/` | Types, interfaces, and unions that catch mistakes in test code before it runs. | 4/5 |
| SQL with MySQL | `/sdet/sql-mysql/` | Select, filter, join, and group data in MySQL to check what an app really saved. | 4/5 |
| Programming Problem Solving | `/sdet/problem-solving/` | Strings, arrays, counting, duplicates, and sorting: small problems that build the logic for code interviews and test scripts. | 4/5 |
| Backend with Node.js and Express | `/sdet/backend-node-express/` | Routes, middleware, JSON bodies, login, and error handling in a small REST API. | 4/5 |
| Frontend with React and Next.js | `/sdet/frontend-nextjs/` | Components, props, state, effects, routing, and Server and Client Components in a Next.js app. | 4/5 |
| Docker | `/sdet/docker/` *(link-out, no own page)* | What Docker is, then images, Compose, and volumes: the Containers pages of DevOps & Cloud. | 4/5 |
| System Design | `/sdet/system-design/` *(link-out, no own page)* | Networks, DNS, proxies, databases, consistency, architecture, and reliability: the System Design Course. | 4/5 |
| Performance Testing with k6 | `/sdet/performance-testing/` *(link-out, no own page)* | Performance testing and k6, from the first script to dashboards and CI: the k6 module. | 4/5 |
| System Design in Practice | `/sdet/system-design-in-practice/` *(link-out, no own page)* | Scaling, load balancers, caching with Redis, queues, rate limits, idempotency, and monitoring, with what a tester checks: the Architecture module. | 4/5 |
| Linux | `/sdet/linux/` *(link-out, no own page)* | The shell, files, users, processes, networking, services, and troubleshooting: the Linux command sheets. | 4/5 |
| Security Testing | `/sdet/security-testing/` *(link-out, no own page)* | A safe practice lab, Nmap, web flaws tested with Burp Suite and ZAP, API and database security, security scans in CI, and a practice penetration test: the Security Testing module. | 4/5 |
| AWS Basics | `/sdet/aws/` *(link-out, no own page)* | Cloud concepts, then EC2, S3, VPC, IAM, and the AWS databases: the Cloud and AWS pages of DevOps & Cloud. | 4/5 |
| UI Automation with Playwright | `/sdet/playwright-ui/` | Locators, actions, web-first assertions, page objects, and traces in Playwright Test. | 5/5 |
| API Automation with Playwright | `/sdet/playwright-api/` | API tests with the request fixture: requests, response checks, test data, and login. | 5/5 |
| CI/CD | `/sdet/ci-cd/` *(link-out, no own page)* | Pipelines with Jenkins and GitHub Actions: the CI/CD page of DevOps & Cloud. | 4/5 |
| Interview Preparation | `/sdet/interview-preparation/` *(link-out, no own page)* | Testing interview questions, system design practice, and how to answer a design interview. | 4/5 |
| Practice on a Real Project | `/sdet/real-project/` *(link-out, no own page)* | One real QA practice project, from the bug hunt to the retest: the Case Study of the tutorial. | 4/5 |

#### Security Testing (`security`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| Security Basics and a Practice Lab | `/security/security-basics-and-lab/` | The three security goals, vulnerability and risk, written permission, and a safe lab with Docker, Kali Linux, and Juice Shop. | 3/5 |
| Network Scanning and Server Hardening | `/security/network-scanning-and-hardening/` | Find open ports and services with Nmap, then close the gaps: fewer services, SSH keys, and a firewall. | 3/5 |
| Web Application Security | `/security/web-application-security/` | Broken access control, injection, and cross-site scripting, tested with Burp Suite and ZAP on Juice Shop. | 3/5 |
| API, Authentication, and Database Security | `/security/api-auth-database-security/` | Object-level authorization (BOLA and IDOR), JWT checks, and safe database queries, practised on OWASP crAPI. | 3/5 |
| AI-Assisted Security Testing | `/security/ai-assisted-security-testing/` | Use an AI assistant to review code, draft test cases, and explain findings, and verify every answer it gives. | 3/5 |
| Security Automation and DevSecOps | `/security/devsecops-automation/` | SAST, dependency, secret, and DAST scans in CI/CD with Semgrep, Trivy, Gitleaks, and the ZAP baseline scan. | 3/5 |
| Cyber Law and Data Protection | `/security/cyber-law-and-data-protection/` | Permission, responsible disclosure, Bangladesh's 2026 cyber and data protection laws, and GDPR basics for testers. | 2/5 |
| Capstone: A Practice Penetration Test | `/security/pentest-capstone/` | Plan, discover, attack, and report on a lab app from start to end, then fix, retest, and rate what you found. | 3/5 |

#### System Design Case Studies (`system-design`)

| Topic | Route | Summary | Relevance |
|---|---|---|---|
| How Apache Kafka Works | `/system-design/kafka/` | A shared log that moves huge streams of events between services. | 4/5 |
| How Google Search Works | `/system-design/google-search/` | How a search engine crawls the web and keeps an index of the pages it finds. | 4/5 |
| How YouTube Works | `/system-design/youtube/` | Upload, convert, store, and stream video to millions of viewers. | 4/5 |
| How Google Docs Works | `/system-design/google-docs/` | Many people edit one document at the same time without a conflict. | 4/5 |
| How WhatsApp Works | `/system-design/whatsapp/` | Deliver chat messages fast, in order, and to phones that are offline. | 4/5 |
| How Airbnb Works | `/system-design/airbnb/` | Search for places to stay and book them without a double booking. | 4/5 |
| How Spotify Works | `/system-design/spotify/` | Stream music with no pauses to listeners all over the world. | 4/5 |
| How Slack Works | `/system-design/slack/` | Send a message to every member of a channel in real time. | 4/5 |
| How Reddit Works | `/system-design/reddit/` | Serve posts, votes, and comments for a very large community site. | 4/5 |
| How Bluesky Works | `/system-design/bluesky/` | A social network where no single company owns your data. | 4/5 |
| How Twitter Works | `/system-design/twitter/` | Build the home timeline of each user from the people they follow. | 4/5 |
| How Uber Computes ETA | `/system-design/uber-eta/` | Estimate when a car arrives, from maps, traffic, and live trip data. | 4/5 |
| How a URL Shortener Works | `/system-design/url-shortener/` | Turn a long link into a short one and redirect each click quickly. | 4/5 |
| How a Stock Exchange Works | `/system-design/stock-exchange/` | Match buy and sell orders fairly, in order, and very fast. | 4/5 |
| How a Payment System Works | `/system-design/payment-system/` | Move money safely, and never charge a customer two times. | 4/5 |

#### Fundamentals (ISTQB-style) — chapters are the routes, sub-items are `##` headings inside one page (`/fundamentals/<slug>/`)

| Chapter | Route | Sub-topics (headings in the page) | Relevance |
|---|---|---|---|
| Testing Basics | `/fundamentals/basics/` | What Is Software Testing; Why Testing Is Necessary; Quality and Quality Assurance; Testing Objectives; Software Testing Misconceptions; QA Generic Skills; QA vs QC | 3/5 |
| Defects and the 7 Principles | `/fundamentals/defects-principles/` | Error, Defect, Bug and Failure; Testing Shows the Presence of Defects; Exhaustive Testing Is Impossible; Early Testing Saves Time and Money; Defects Cluster Together; Tests Wear Out; Testing Is Context Dependent; Absence-of-Defects Fallacy | 3/5 |
| SDLC, STLC and Agile | `/fundamentals/lifecycles/` | Software Testing Life Cycle (STLC); Testing Activities; Software Development Life Cycle (SDLC); SDLC Models; Agile Methodology; ATDD, TDD and BDD | 3/5 |
| Test Types | `/fundamentals/test-types/` | Testing Classification; Static Testing; Dynamic Testing; Smoke, Sanity and Feature Testing; Regression Testing; Exploratory and Ad-hoc Testing; Monkey and Gorilla Testing; Alpha, Beta and A/B Testing; Non-Functional Testing | 3/5 |
| Test Levels, Pyramid and Quadrants | `/fundamentals/levels/` | Test Levels; Component Testing; Integration Testing; System Testing; Acceptance Testing; The Test Pyramid; The Test Quadrants | 3/5 |
| Black-Box Techniques | `/fundamentals/black-box/` | Test Techniques Overview; Equivalence Partitioning; Boundary Value Analysis; Equivalence Partitioning in a Complex Case; Decision Table Testing; State Transition Testing | 4/5 |
| White-Box Techniques | `/fundamentals/white-box/` | Why White-Box Testing Matters; Statement Coverage; Branch Coverage; Condition Testing; Unit Testing; Integration Testing in Code; White-Box Review Checklist | 4/5 |
| Experience-Based Techniques | `/fundamentals/experience-based/` | Error Guessing; Exploratory Testing; Checklist-Based Testing; Black-Box Checklist; White-Box Checklist | 4/5 |
| Planning and Estimation | `/fundamentals/planning/` | Test Plan; Test Strategy; Test Plan vs Test Strategy; Test Effort Estimation; Acceptance Criteria | 3/5 |
| Test Cases, Bugs and Completion | `/fundamentals/test-cases-bugs/` | Test Case; Bug Report; Bug Life Cycle; Bug Triage; Entry and Exit Criteria; Test Completion; Requirement Traceability Matrix (RTM) | 3/5 |
| Interview Questions | `/fundamentals/interview/` | 50 answered Q&A items spanning testing basics/terminology, black/white-box technique questions, and written test-case exercises (login, registration, password reset, search, cart, checkout, file upload, filter/sort, pagination, profile update) plus bug-report/triage questions — too many (50) to enumerate per item here. | 4/5 |

#### Linux — stages are the routes, sub-items are command-sheet cards inside one page (`/linux/<slug>/`)

| Stage | Route | Sub-topics (cards in the page) | Relevance |
|---|---|---|---|
| Shell Basics | `/linux/shell-basics/` | Shell Basics; Basic Commands; Navigation Basics; Command Help; Command Path; Directory Hierarchy; Environment Variables | 5/5 |
| Working with Files | `/linux/files/` | Working with Files; Creating Files and Directories; Copying and Renaming; Moving Files and Directories; Editing Files; Nano; Vim; Soft and Hard Links; Archiving and Compressing | 4/5 |
| Text Processing | `/linux/text-processing/` | Text Processing; Stdout, Stdin, and Stderr; Redirects; Pipes; Tee; grep; awk; cut; sort; uniq; wc; head; tail; nl; paste; join; split; tr; expand; unexpand | 5/5 |
| Users and Permissions | `/linux/users-permissions/` | User Management; Users and Groups; Create, Update, and Delete Users; Super User; File Permissions; Managing Permissions; Permissions Cheat Sheet | 4/5 |
| Processes | `/linux/processes/` | Process Management; Listing and Finding Processes; Background and Foreground Processes; Killing Processes; Process Signals; Process Priorities; Process Forking; Ulimits | 4/5 |
| Shell Scripting | `/linux/shell-scripting/` | Shell Programming; Variables; Literals; Conditionals; Loops; Debugging | 5/5 |
| Packages | `/linux/packages/` | Package Management; Package Repositories; Finding and Installing Packages; Installing, Removing, and Upgrading Packages; Listing Installed Packages; Snap | 3/5 |
| Disks and Filesystems | `/linux/disks-filesystems/` | Disks and Filesystems; Filesystems; Inodes; Mounts; Adding Disks; Swap; LVM | 3/5 |
| Networking | `/linux/networking/` | Networking; TCP/IP; Ethernet, ARP, and RARP; Subnetting; IP Routing; DHCP; DNS Resolution; ICMP; ping; traceroute; netstat; Netfilter; Packet Analysis; SSH; File Transfer | 4/5 |
| Boot and Services | `/linux/boot-services/` | Booting Linux; Boot Loaders; Service Management; Creating Services; Starting and Stopping Services; Checking Service Status; Checking Service Logs; Running Services | 3/5 |
| Troubleshooting | `/linux/troubleshooting/` | Server Review; Uptime and Load; Available Memory and Disk; System Logs; Authentication Logs; Troubleshooting | 5/5 |
| Containers | `/linux/containers/` | Containerization; Container Runtime; Docker; Cgroups | 3/5 |

## 3. Duplicate / heavily overlapping topics within this app

The "link"-kind mechanism already prevents most infra duplication: 15 of Course's 55 entries and 11 of SDET's 20 entries are stub links into Architecture/other modules rather than rewritten content (good existing practice — do not "fix" these, reuse the pattern). Real duplication risk is concentrated in the **7 separate AI modules** (`ai-agents`, `ai-concepts`, `harness`, `ai-engineering`, `ai-skills`, `ai-ml-testing`, plus the `agentic-qa` nav group), none of which use the link mechanism to point at each other:

| Concept | Appears in (module → topic) | Note |
|---|---|---|
| "What is an agent / the agent loop" | `ai-agents/agent-basics`+loop pages, `ai-concepts/agentic-loops`, `harness/agent-loop`, `ai-engineering/ai-agents`, `ai-skills/ai-agents`, `foundations/how-claude-code-works`, `ai-concepts/agent-harness` | Up to **7** separate "what is an agent/loop" explanations at different altitudes (conceptual infographic vs harness-mechanics vs build vs Claude-Code-specific). Highest duplication risk in the app. |
| Context window / context engineering | `ai-skills/context-engineering`, `ai-engineering/context-engineering`, `harness/context-management`, `foundations/how-claude-code-works`, `ai-agents/build-context` | 5 places explain "what's in the context window." |
| MCP | `ai-concepts/mcp`, `ai-skills/mcp-connectors`, `extend/mcp`, `agentic-qa/project-setup` | 4 places; `extend/mcp` and `agentic-qa/project-setup` are reasonably distinct (generic MCP vs Claude-Code-specific setup), but `ai-concepts/mcp` and `ai-skills/mcp-connectors` cover near-identical ground. |
| Guardrails | `harness/guardrails`, `ai-agents/guardrails`, `ai-concepts/guardrails`, `ai-engineering/guardrails-and-safety`, `ai-ml-testing/guardrails-bias` | 5 places; the first 4 are essentially the same concept explained 4 times. |
| Observability / evals | `ai-agents/observability-and-evals`, `ai-concepts/observability`, `ai-concepts/evals`, `ai-engineering/observability`, `ai-engineering/production-monitoring`, `ai-ml-testing/ai-observability`, `ai-ml-testing/production-observability`, `ai-skills/ai-evals` | Most fragmented cluster: at least **8** pages touch observability or evals from slightly different angles. |
| Subagents / multi-agent | `ai-concepts/subagents`, `extend/subagents`, `agentic-qa/multi-agent-qa`, `ai-ml-testing/multi-agent-testing`, `ai-ml-testing/agent-architecture`, `ai-ml-testing/agent-decision-testing` | Conceptually fine (concept vs Claude-Code feature vs QA-system design vs testing them), but worth a cross-link pass so each page states what it does *not* cover. |
| RAG | `ai-engineering/rag-basics`, `ai-skills/rag`, `ai-ml-testing/rag-testing-basics` (+3 more RAG-testing pages) | Build vs use vs test — acceptable layering, but the two "basics" pages (`ai-engineering/rag-basics`, `ai-skills/rag`) likely repeat the same intro. |
| CI/CD | `devops/ci-cd`, `ai-engineering/ci-cd-for-ai`, `ai-ml-testing/cicd-eval-pipelines`, `automate/headless`+`automate/github-actions`, `sdet/ci-cd` (link) | 5 angles on "run X in CI" — distinct enough (general/AI-ops/eval-pipelines/Claude-Code/link) but worth a single "CI/CD map" page tying them together. |
| Playwright | `automate/playwright`, `agentic-qa/playwright-with-claude`, `agentic-qa/playwright-framework`, `sdet/playwright-ui`, `sdet/playwright-api`, `ai-ml-testing/chatbot-ui-testing` | **6** separate Playwright pages. Each has a distinct angle (MCP-driven exploration / basics+fixtures / page-object framework / UI automation / API automation / testing a chatbot UI), but this is the single most-repeated practical skill in the app and a strong candidate for one consolidated "Playwright track" cross-reference. |
| System design basics (caching/LB/CDN/queues/microservices) | `architecture/*` (owns the content) vs `course/*` (15 of these are already link-stubs into Architecture) | Already de-duplicated via links — flagged here only to confirm it is **not** a problem. |
| Docker/containers | `devops/docker-basics`+`docker-images-compose`+`docker-in-practice`, `linux/containers` (4 sub-topics), `security/security-basics-and-lab` (Docker-based lab setup) | 3 modules teach Docker basics independently; `linux/containers` is thin (4 cards) and mostly redundant with `devops/docker-basics`. |
| Security of AI systems | `ai-engineering/security`, `ai-ml-testing/owasp-llm-risks`+`red-teaming`+`guardrails-bias`, vs the dedicated `security` module (classic appsec/pentest, not LLM-specific) | Naming collision risk: a learner could expect the `security` module to cover LLM/AI security and find it does not (see gap below). |

## 4. Low-value / niche / filler topics (tangential to the target profile)

- **`ai-skills`: `ai-video`, `voice-and-avatars`, `image-generation`, `voice-agents`, `decks-and-design`, `meeting-intelligence`** — general productivity/consumer-AI skills (make a video, clone a voice, generate slides). Zero QA/SDET relevance; this is the single largest block of off-profile content in the app (6 of 20 topics in the module).
- **`devops`: `cncf-build-deliver`, `cncf-runtime-data`, `cncf-network-security-observability`** (3 topics) — a survey of CNCF-landscape project names. Useful trivia for a cloud-architecture interview, low practical value for a QA/SDET; could be compressed to a single reference page.
- **`security`: `cyber-law-and-data-protection`** — covers Bangladesh's 2026 cyber/data-protection law specifically. Geographically niche for a general "AI-ready QA/SDET" profile (keep only the GDPR-basics half).
- **`course`: `geohashing`** — a narrow system-design-interview trick (geospatial indexing for ride-hailing-style questions); low generalizable value outside FAANG-style interviews.
- **`ai-ml-testing`: `synthetic-data-dspy`** — ties testing content to one specific library (DSPy) rather than the generalizable technique (synthetic test-data generation); narrower than the rest of the module.
- **`devops`: `ansible`, `terraform-iac`** — valuable DevOps skills in general, but secondary to Docker/K8s/CI-CD for a *testing* career; keep but deprioritize versus the Docker/K8s/CI-CD core.
- **`fundamentals`** as a whole — classic ISTQB-syllabus content (black-box/white-box techniques, SDLC models, test levels). Solid foundation but not AI-specific or advanced; appropriate as a quick-refresher module, not a focus area for an *advanced* AI-ready SDET.
- **`course`: 5 case studies (`url-shortener`, `whatsapp`, `twitter`, `netflix`, `uber`)** largely overlap with the dedicated, deeper `system-design` module's case studies (which already covers WhatsApp, Twitter/Bluesky, Uber ETA, URL shortener) — the Course versions are thinner "link" stubs in some cases and read as interview-prep filler once the System Design module is done.

## 5. Content gaps relative to the target profile

The app is strong on Claude-Code-specific agentic QA (`agentic-qa`, `case-study`, `extend`) and on AI/ML testing theory (`ai-ml-testing`), but several things a working AI-ready SDET needs are thin or missing entirely:

1. **Testing the coding agent itself.** Nothing covers evaluating an AI coding agent's own output: flaky/incorrect agent-generated tests, SWE-bench-style agent benchmarks, regression-testing a prompt/skill/subagent across model upgrades, or "how do I know my Claude Code setup didn't get worse." `ai-ml-testing` tests chatbots/RAG/agents-as-a-product, not agents-as-a-development-tool.
2. **API contract/schema testing.** `sdet/api-testing-postman` and `course/rest-graphql-grpc` are the only touchpoints; no OpenAPI/schema validation, no consumer-driven contract testing (Pact), no GraphQL/gRPC test automation specifics despite the course page explaining the protocols conceptually.
3. **Visual regression and accessibility (a11y) testing.** Not covered anywhere — no Percy/Chromatic/axe-core/Playwright accessibility assertions, despite Playwright being the app's primary automation tool.
4. **Flaky-test management and test-suite health at scale.** Touched only narratively inside `case-study/lessons` and `agentic-qa/playwright-framework`; no standalone treatment of retry strategy, quarantine, parallelization/sharding, or CI flake-rate tracking.
5. **Prompt-injection / jailbreak defense specifically for coding agents** (as opposed to chatbots/RAG apps). `ai-ml-testing/owasp-llm-risks` and `red-teaming` are framed around consumer-facing LLM apps; nothing addresses the agentic-coding-tool threat model (malicious repo content, supply-chain prompts in README/comments, tool-permission escalation) even though `extend`/`harness`/`agentic-qa` cover permissions conceptually.
6. **Production observability tooling specifics.** `ai-engineering/observability`, `ai-ml-testing/production-observability`, and `ai-concepts/observability` stay conceptual; no walkthrough of a concrete tool (LangSmith, Langfuse, Arize, OpenTelemetry GenAI semantic conventions) a QA engineer would actually open to debug a failed agent trace.
7. **Mobile app testing** — not covered at all (no Appium/mobile-specific content); may be fine if out of scope for this learner, but worth an explicit decision since "advanced SDET" roadmaps often expect it.
8. **Cross-linking agent-memory into AI/ML testing.** `agent-memory` explains the 7 memory types conceptually but `ai-ml-testing` never references them when testing agents — e.g. no "how do you test that episodic/procedural memory actually persists and is retrieved correctly," a natural bridge topic that is currently a gap between two modules that otherwise look designed to connect.
9. **A single "AI testing tool landscape" reference** — the app teaches Promptfoo, DeepEval, LangChain/LangGraph, Giskard, k6, and Playwright in isolation across different modules, but there is no one page mapping "what tool do I reach for, for which testing job" (a map a practitioner needs when choosing between overlapping options).
10. **Quizzes/knowledge checks are entirely absent** from the whole app outside Architecture's one practice-questions page and Fundamentals' interview-Q&A chapter — every other module is read-only prose with "voices" (Technical/Layman/Bangla framings) but no self-check mechanism, which matters for an Ultralearning redesign that wants retrieval practice, not just reading.
