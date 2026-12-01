/**
 * Priority ratings for every Ultralearning topic: judged 1-5 ratings with a written reason for each,
 * plus an optional note when a topic's tier disagrees with its computed score.
 * Merged onto each topic in topics.ts. No imports, so there is no cycle.
 *
 * Target learner: an AI-ready QA/SDET (agentic QA, Claude Code, MCP, Playwright, RAG/LLM/agent
 * testing, evals, red teaming, CI/CD, Linux/Docker). The fourth factor, dependency, is not here:
 * priority.ts computes it from the prerequisite graph.
 * Relevance follows docs/learning-system/audit-ai-testing-guide.md.
 * Difficulty is the effort to learn the topic (hours and breadth). It is shown, but it never
 * changes the score.
 */

export type PriorityRationale = {
  relevance: string;
  frequency: string;
  impact: string;
  difficulty: string;
};

export type TopicPriority = {
  relevance: number;
  frequency: number;
  impact: number;
  /** Learning effort. Shown to the learner, never part of the score. */
  difficulty: number;
  rationale: PriorityRationale;
};

export type TopicPriorityData = { priority: TopicPriority; tierNote?: string };

type Row = [
  ratings: [relevance: number, frequency: number, impact: number, difficulty: number],
  reasons: [relevance: string, frequency: string, impact: string, difficulty: string],
  tierNote?: string,
];

const ROWS: Record<string, Row> = {
  // ---------- Tier 1 ----------
  "agentic-qa": [
    [5, 5, 5, 4],
    [
      "All ten lessons are the daily job of an AI-ready QA: requirements, test design, execution and a multi-agent QA system.",
      "You run this workflow on every story and every release, so it is the most used skill on the map.",
      "It turns a vague story into traceable tests and bug reports, which is the result a QA is judged on.",
      "About 20 hours and ten lessons that combine prompting, test design, MCP and Playwright, so it needs many skills at once.",
    ],
  ],
  extend: [
    [5, 5, 5, 3],
    [
      "Skills, subagents, hooks and MCP are the parts every QA agent workflow is built from.",
      "You touch a skill, a hook or an MCP server in almost every session once you work with Claude Code.",
      "One good skill or hook removes a repeated manual step and makes agent output safer and more repeatable.",
      "Five short lessons and about 14 hours; each part is small, but they must work together in a live session.",
    ],
  ],
  automate: [
    [5, 5, 5, 3],
    [
      "Headless runs, GitHub Actions and Playwright are how agent output becomes a repeatable pipeline.",
      "A CI job runs on every pull request, so this skill is used each working day.",
      "It moves checks from your laptop into a gate that stops regressions before merge.",
      "Three lessons and about 16 hours; the hard part is debugging CI runs, not the concepts.",
    ],
  ],
  "ai-ml-testing": [
    [5, 4, 5, 5],
    [
      "It is the direct answer to how you test AI systems: evals, hallucinations, RAG, agents and red teaming.",
      "You use it on each AI feature you ship, but not on every plain web or API test.",
      "It decides whether an AI feature is safe to release, and few testers have this skill yet.",
      "The largest module at 47 pages and about 40 hours, with statistics, tooling and security ideas to learn.",
    ],
  ],
  harness: [
    [5, 4, 4, 2],
    [
      "The six harness parts explain why an agent did what it did, which every agent tester must debug.",
      "You reach for the loop and permission model whenever an agent run surprises you.",
      "A clear mental model cuts debug time and helps you set safe permissions and guardrails.",
      "Only six short lessons and about 8 hours; the ideas are few and concrete.",
    ],
  ],

  // ---------- Tier 2 ----------
  foundations: [
    [4, 5, 4, 3],
    [
      "Prompting for QA and ISTQB test design with Claude are core QA skills, but they are not agent-specific.",
      "Every prompt you write uses these habits, so you apply them all day.",
      "Specific prompts with a check Claude can run raise the quality of every later output.",
      "Four lessons and about 8 hours; test design techniques take real practice to apply well.",
    ],
  ],
  "getting-started": [
    [5, 2, 3, 2],
    [
      "Install, models and permission modes are needed before any Claude Code work can start.",
      "You set it up once and tweak the permission mode now and then, so use is rare after week one.",
      "It unblocks everything else, but by itself it adds little to the quality of your tests.",
      "Three short how-to pages and about 3 hours with no theory.",
    ],
  ],
  configure: [
    [4, 4, 4, 3],
    [
      "CLAUDE.md and the .claude folder teach the agent your stack, which any team setup needs.",
      "You edit rules and settings whenever a project, a tool or a permission changes.",
      "Good project memory stops repeated mistakes and makes the agent follow team conventions.",
      "Two lessons and about 4 hours; settings scopes and permission rules are easy to get wrong.",
    ],
  ],
  "case-study": [
    [4, 3, 4, 3],
    [
      "The dMoney walkthrough rehearses Tier 1 skills on one real codebase, so it is practice, not new skill.",
      "You work through it once or twice, then reuse its patterns on your own project.",
      "Seeing a full bug hunt, PR review and retest cycle makes the skills stick better than reading.",
      "Seven lessons and about 12 hours; it needs the practice app running and Tier 1 skills in hand.",
    ],
  ],
  "ai-agents": [
    [4, 3, 4, 2],
    [
      "It explains one agent loop turn, the base for testing any agent.",
      "You need the loop mental model when you read agent traces, but not on every task.",
      "It is the shared primer that Harness, AI/ML Testing and Agent Memory all build on.",
      "Ten short, visual lessons and about 6 hours; the ideas are simple.",
    ],
  ],
  "ai-engineering": [
    [3, 3, 4, 4],
    [
      "It teaches how to build AI systems, which a tester needs to understand but rarely builds alone.",
      "You meet RAG, evals and observability when you test them, not when you build them.",
      "Knowing how the system is built helps you ask sharper test questions and find weak points.",
      "Twenty-eight pages and about 18 hours covering prompting, RAG, agents and operations.",
    ],
    "Tier 2 by its role as the builder-side view of AI, but the score is lowest in its tier because a QA mostly tests these systems and rarely builds them.",
  ],
  sdet: [
    [4, 4, 4, 5],
    [
      "The SDET roadmap covers API testing, JS/TS, SQL and CI, the backbone of the full-stack tester role.",
      "You use API checks, SQL and TypeScript in most automation work.",
      "It widens what you can automate and check, but most steps link to other modules.",
      "Twenty steps and about 30 hours across many languages and tools; the widest topic after AI/ML Testing.",
    ],
  ],

  // ---------- Tier 3 ----------
  fundamentals: [
    [3, 3, 3, 2],
    [
      "ISTQB-style theory is a solid base but not advanced or AI-specific for this learner.",
      "You use test levels and techniques now and then, mostly for planning and interviews.",
      "It gives shared vocabulary, yet it rarely changes the result of a test run.",
      "Eleven chapters and about 10 hours of familiar, well-explained theory.",
    ],
  ],
  linux: [
    [4, 3, 3, 3],
    [
      "Shell, logs and networking are needed to debug CI runners and containers.",
      "You use a handful of commands often, but most of the 90 sub-topics seldom.",
      "Strong troubleshooting skills speed up root-cause work, though the effect is indirect.",
      "Twelve stages and about 12 hours of commands to memorise and practise.",
    ],
    "Tier 3 because most of its 90 sub-topics are used on demand, even though troubleshooting is valuable; its score stays below the Tier 2 average.",
  ],
  "ai-skills": [
    [2, 2, 2, 2],
    [
      "Much of it is general AI productivity (video, voice, slides) with little QA or SDET use.",
      "You will rarely use the consumer-AI lessons in a testing week.",
      "Only the prompting, RAG and evals pages help your testing, and those are covered elsewhere.",
      "Twenty light lessons and about 10 hours with no deep technical barrier.",
    ],
  ],
  "ai-concepts": [
    [3, 3, 3, 1],
    [
      "A nine-term glossary of agent infrastructure that restates Agents, Harness and AI/ML Testing.",
      "You scan it for a quick refresher when a term is unclear.",
      "It helps review fast, but depth comes from the modules it summarises.",
      "Only nine short pages and about 5 hours; it is a glossary.",
    ],
  ],
  "agent-memory": [
    [3, 2, 3, 2],
    [
      "The seven memory types matter when you test agents that remember, a small slice of the job.",
      "Few of your tests touch agent memory, so use is occasional.",
      "It helps you design tests for persistence and recall, a known gap in many suites.",
      "Seven short conceptual lessons and about 5 hours.",
    ],
  ],
  devops: [
    [4, 3, 3, 4],
    [
      "Git, CI/CD, Docker and Kubernetes are the environment your tests run in.",
      "You use Git and Docker often, while Kubernetes, Terraform and cloud topics come up seldom.",
      "It lets you reproduce failures and own the pipeline, but it is a supporting skill for QA.",
      "Twenty-four pages and about 20 hours across many tools and concepts.",
    ],
  ],
  security: [
    [3, 2, 3, 4],
    [
      "A classic pentest and appsec course; it is not about LLM security, so it is only partly on target.",
      "You run a scan or review a finding on some releases, not weekly.",
      "Basic security checks catch serious bugs, but the full pentest skill set is beyond a QA role.",
      "Eight modules and about 16 hours with tools, networking and legal topics.",
    ],
  ],
  k6: [
    [3, 3, 3, 3],
    [
      "Performance testing with k6 is a real QA duty, but only one of several test types.",
      "You run a load test before big releases rather than on each change.",
      "A threshold in CI can stop a slow release, a clear but narrow win.",
      "Twenty lessons and about 10 hours; it needs JavaScript and metrics knowledge.",
    ],
  ],

  // ---------- Tier 4 ----------
  "system-design": [
    [2, 2, 3, 3],
    [
      "Fifteen how-it-works deep dives on big systems; useful background, far from daily agentic QA.",
      "You read these for interviews or design reviews, a few times a year.",
      "They sharpen risk thinking for large systems, but the payoff is long term.",
      "Fifteen deep cases and about 15 hours; each one needs prior architecture knowledge.",
    ],
  ],
  architecture: [
    [3, 2, 2, 3],
    [
      "Scaling, caching, queues and microservices help you reason about what a change can break.",
      "You apply these ideas in design reviews and incident work, not in daily test writing.",
      "It improves risk analysis a little, but gives no direct testing technique.",
      "Twenty pages and about 15 hours of distributed-systems theory.",
    ],
  ],
  course: [
    [2, 1, 2, 4],
    [
      "A broad system design syllabus; most of it is theory with little link to QA tasks.",
      "You would use it almost only in a system design interview.",
      "It adds background, but its main cases overlap the System Design module.",
      "Fifty-five pages and about 25 hours, the longest and most theory-heavy topic on the map.",
    ],
  ],
};

const ids = Object.keys(ROWS);
if (ids.length !== 23) throw new Error(`priority-data: expected 23 rows, got ${ids.length}`);

export const PRIORITY_DATA: Record<string, TopicPriorityData> = Object.fromEntries(
  Object.entries(ROWS).map(([id, [r, why, tierNote]]) => [
    id,
    {
      priority: {
        relevance: r[0],
        frequency: r[1],
        impact: r[2],
        difficulty: r[3],
        rationale: { relevance: why[0], frequency: why[1], impact: why[2], difficulty: why[3] },
      },
      ...(tierNote ? { tierNote } : {}),
    },
  ]),
);
