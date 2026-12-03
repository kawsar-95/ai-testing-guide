/**
 * The active-recall quiz bank: at least 5 questions per Tier 1 topic and 4 per Tier 2 topic (65 total).
 * Every question is grounded in one real content file (see `source`): read that file first, then write a
 * question only it answers. Integrity rules enforced by tests/quiz-integrity.test.ts:
 *  - exactly 4 choices, correct answers spread evenly across all 4 positions (checked per-topic and bank-wide)
 *  - the correct option is never systematically the longest or most detailed
 *  - no "all/none of the above" or other test-taking tells
 *  - `why` (>= 40 chars) explains the answer and the main distractor's misconception
 *  - `source` is a real, existing repo-relative file (content/<dir>/*.mdx)
 * A learner who knows nothing cannot reach the 80% mastery bar by guessing position, length, or wording.
 */
import type { TopicId } from "./topics.ts";

export type QuizQuestion = {
  id: string;
  prompt: string;
  /** Exactly 4 choices. */
  choices: readonly string[];
  /** Index into `choices`. */
  answer: number;
  /** Why the answer is right, and what the strongest distractor gets wrong. >= 40 chars. */
  why: string;
  /** Repo-relative path of the content file this question is grounded in. */
  source: string;
};

export type TopicQuiz = { topicId: TopicId; questions: readonly QuizQuestion[] };

export const QUIZZES: readonly TopicQuiz[] = [
  {
    topicId: "agentic-qa",
    questions: [
      {
        id: "agentic-qa-1",
        prompt: "A team gives its reviewer subagent `tools: Read, Grep, Glob` and no Edit or Write. When asked to directly fix a flagged test case itself, what happens?",
        choices: [
          "It cannot, because Claude Code enforces the tool list, not the model",
          "It fixes the case because the prompt said to review, which implies fixing",
          "It asks the test-designer agent to fix the case on its behalf automatically",
          "It fixes the case only if the main session is in plan mode",
        ],
        answer: 0,
        why: "The multi-agent QA page stresses that permission/tool limits are enforced by Claude Code itself, not by the agent's own prompt; a reviewer with no Edit/Write literally cannot write, no matter what it is asked. The first distractor is the common misconception that instructions are guarantees.",
        source: "content/agentic-qa/multi-agent-qa.mdx",
      },
      {
        id: "agentic-qa-2",
        prompt: "A tester is testing a feature with only an old wiki page and no real spec. Which approach does this module recommend?",
        choices: [
          "Skip testing until a formal specification document is written",
          "Run a time-boxed exploratory session guided by a written test charter",
          "Copy the current code behavior directly into the expected results",
          "Wait for the test-oracle problem to be solved by the vendor",
        ],
        answer: 1,
        why: "Test Charters recommends session-based exploratory testing with a time-boxed charter when specs are missing, using multiple oracle sources with a confidence rating. Treating the code itself as the spec is explicitly called out as a trap: every bug becomes a 'rule'.",
        source: "content/agentic-qa/test-charters.mdx",
      },
      {
        id: "agentic-qa-3",
        prompt: "In the four-role QA agent design, why does the `qa-reviewer` agent get no Write tool at all?",
        choices: [
          "Because write access always costs more tokens than read access, so the reviewer is kept cheap",
          "Because only the test-executor agent is allowed to touch files",
          "So it stays independent and cannot quietly fix the very work it is judging",
          "Because Write tools are deprecated in the newest Claude Code release",
        ],
        answer: 2,
        why: "The page's own rule is 'a reviewer that cannot write' so its verdict is an independent judgment, never a silent patch of the work under review. The token-cost distractor is a real but irrelevant factor here, not the stated reason.",
        source: "content/agentic-qa/multi-agent-qa.mdx",
      },
      {
        id: "agentic-qa-4",
        prompt: "A requirement analysis turns up a limit that only the application code implies, with no ticket or doc stating it. How should this be recorded?",
        choices: [
          "As a confirmed acceptance criterion right away, since the running code is treated as fully authoritative",
          "As a duplicate of an existing criterion and safely discarded",
          "As a test case with a status of already passed",
          "As a guess/assumption, to be confirmed by a stakeholder before it becomes a rule",
        ],
        answer: 3,
        why: "Both Requirements and Test Charters warn against treating code-only behavior as ground truth: an unconfirmed rule stays a question or an assumption until a person confirms it, because the code may itself be the bug.",
        source: "content/agentic-qa/requirements.mdx",
      },
      {
        id: "agentic-qa-5",
        prompt: "Why does the tutorial suggest each QA agent write its full result to a file and return only the path plus a short status?",
        choices: [
          "Because writing a file from a subagent costs no tokens at all, unlike returning text in the conversation",
          "Because a chat-only summary can silently drop the evidence the next agent needs",
          "Because Claude Code cannot display long text in a terminal",
          "Because files are required before a subagent is allowed to stop",
        ],
        answer: 1,
        why: "The hand-off section explains that a delegation summary can lose detail, so routing real evidence through a file (not just a chat summary) keeps it intact for the next agent and for a human to inspect later.",
        source: "content/agentic-qa/multi-agent-qa.mdx",
      },
      {
        id: "agentic-qa-6",
        prompt: "A QA workspace connects a MySQL MCP server during an exploratory session. What does this module say to do with its permissions?",
        choices: [
          "Grant full create/update/delete so Claude can repair bad data on the fly",
          "Grant no permissions and rely only on the prompt to say 'read-only'",
          "Grant list, read, and utility only, with a database user that cannot write",
          "Grant admin rights so schema changes can be explored too",
        ],
        answer: 2,
        why: "QA Workspace & Tooling is explicit that exploration should use list/read/utility only plus a read-only DB user (MCP_REQUIRE_READONLY_DB_USER), because prompt instructions alone are not enforcement.",
        source: "content/agentic-qa/qa-workspace.mdx",
      },
    ],
  },
  {
    topicId: "extend",
    questions: [
      {
        id: "extend-1",
        prompt: "A `.claude/rules/tests.md` file has `paths: [\"tests/**/*.spec.ts\"]` in its frontmatter. When does Claude Code load it?",
        choices: [
          "At every session start, regardless of which files Claude touches, because `paths` is only a hint for the editor",
          "Only when Claude reads, writes, or edits a file matching that path",
          "Only on the first session after the file is created",
          "Never, because rules do not support a paths field",
        ],
        answer: 1,
        why: "QA Workspace & Tooling states that a rule with `paths` loads only when Claude works on a matching file, unlike a rule with no paths which loads at launch. 'Never' misreads the fact that paths IS a supported field.",
        source: "content/extend/skills.mdx",
      },
      {
        id: "extend-2",
        prompt: "A skill's `tools` field lists only `Read, Grep, Glob, Bash`, but its body tells the agent to also query Jira through an MCP server. What happens?",
        choices: [
          "The subagent automatically also inherits every MCP tool of the parent session, since tool lists are only a default",
          "The MCP call succeeds once, then fails on every later call",
          "The subagent cannot use any MCP tool, because the list is built-in tools only",
          "Claude Code rewrites the tools field to add the needed MCP tool",
        ],
        answer: 2,
        why: "Subagents explains that an explicit `tools` list of only built-in tools denies every MCP tool, even if the prompt describes using one — omitting `tools` is what inherits everything, not listing some tools.",
        source: "content/extend/subagents.mdx",
      },
      {
        id: "extend-3",
        prompt: "A hook script exits with status code 2 from a `PreToolUse` handler matched to `Edit|Write`. What is the practical effect?",
        choices: [
          "The edit still runs, but a warning is logged for a human to review later",
          "Claude Code ignores the exit code unless it is wrapped in JSON",
          "Only edits made by subagents are blocked, not the main session",
          "The edit is blocked and Claude receives the exit reason as feedback",
        ],
        answer: 3,
        why: "Hooks states that a PreToolUse hook exiting with code 2 blocks the tool call and surfaces the reason to Claude as feedback — this is the mechanism the tutorial uses to protect application code, unlike an advisory CLAUDE.md note.",
        source: "content/extend/hooks.mdx",
      },
      {
        id: "extend-4",
        prompt: "A plugin defines an MCP server inside its own `.mcp.json`. What must a subagent's `tools` field use to reach that server's tools?",
        choices: [
          "The full namespaced form, e.g. `mcp__plugin_<plugin>_<server>__<tool>`",
          "The short server name, exactly as written in the plugin's manifest",
          "No tools field at all works, since plugin servers are always inherited",
          "A separate `.mcp.json` copied manually into the project root",
        ],
        answer: 0,
        why: "Plugins & Marketplaces warns this is a common mistake: a plugin's MCP server registers under a longer namespaced tool name, so a subagent must use the full `mcp__plugin_<plugin>_<server>__<tool>` form or omit tools entirely to inherit everything.",
        source: "content/extend/plugins.mdx",
      },
      {
        id: "extend-5",
        prompt: "Two different skills exist with the same name: one personal (`~/.claude/skills/`) and one in the project (`.claude/skills/`). Which one runs?",
        choices: [
          "The project skill always wins over a personal skill of the same name",
          "Claude Code refuses to start until the name clash is resolved",
          "The personal skill wins over the project skill of the same name",
          "Both run, one after the other, merging their instructions",
        ],
        answer: 2,
        why: "Skills & Commands gives the precedence order: enterprise beats personal, and personal beats project — so of just these two, the personal skill under `~/.claude/skills/` takes priority over the project one.",
        source: "content/extend/skills.mdx",
      },
      {
        id: "extend-6",
        prompt: "Why does MCP (Model Context Protocol) matter for a QA workspace, according to this module?",
        choices: [
          "It is a UI framework specifically for building custom dashboards inside the Claude Code terminal interface",
          "It replaces the need for permission rules in a project",
          "It only works with Anthropic's own first-party servers",
          "It lets Claude Code reach external tools and data, like Jira or a test database",
        ],
        answer: 3,
        why: "MCP Servers describes MCP as the open standard that connects Claude to external tools and data (the docs' own comparison is a USB-C port), e.g. reading a Jira ticket or querying a database — it does not touch permission enforcement at all.",
        source: "content/extend/mcp.mdx",
      },
    ],
  },
  {
    topicId: "automate",
    questions: [
      {
        id: "automate-1",
        prompt: "A CI job runs `claude -p \"...\" --allowedTools \"Read,Edit,Bash\"`. What does this module recommend doing differently for a real pipeline?",
        choices: [
          "Avoid `-p` entirely and always use the interactive terminal in CI",
          "Remove `--allowedTools` so every tool is pre-approved automatically and the job never stalls",
          "Scope the Bash rule narrowly, e.g. `Bash(npm test)`, instead of the bare tool",
          "Switch to `--bg` so the run continues after the workflow exits",
        ],
        answer: 2,
        why: "Headless & CI shows this exact example and then recommends a scoped Bash rule like `Bash(npm test)` for CI rather than the bare `Bash` tool shown in the docs' own example — and notes `--bg` is rejected together with `-p`.",
        source: "content/automate/headless.mdx",
      },
      {
        id: "automate-2",
        prompt: "A GitHub Actions workflow for the Claude Code Action has a `prompt` input set. Which mode does this put the Action into, and where does its output go?",
        choices: [
          "Interactive mode always runs regardless of inputs; it waits for an @claude mention in a comment",
          "Review mode; it only comments on pull requests, never issues",
          "Debug mode; it prints the raw API request and response",
          "Automation mode; it runs unprompted, with the result going to the workflow log",
        ],
        answer: 3,
        why: "GitHub Actions explains that a `prompt` input switches the Action to automation mode (no mention needed), with the result going to the workflow run log by default — interactive mode is the one that waits for @claude.",
        source: "content/automate/github-actions.mdx",
      },
      {
        id: "automate-3",
        prompt: "In Playwright Test, why is `await expect(locator).toBeVisible()` preferred over checking visibility with a plain if-statement right after an action?",
        choices: [
          "It is a web-first assertion that retries until it passes or times out",
          "It is the only syntax that works inside a page object class",
          "It skips Playwright's built-in actionability checks for speed",
          "It automatically screenshots the page before every check",
        ],
        answer: 0,
        why: "Browser Testing with Playwright calls these 'web-first assertions': they retry automatically instead of failing on a single snapshot in time, which is exactly what a flaky-prone manual if-check does not do.",
        source: "content/automate/playwright.mdx",
      },
      {
        id: "automate-4",
        prompt: "The Playwright MCP README explicitly warns about which tool as effectively remote code execution?",
        choices: [
          "`browser_snapshot`, because reading the full accessibility tree on every call is considered unsafe",
          "`browser_run_code_unsafe`, which runs arbitrary JavaScript in the server process",
          "`browser_click`, because it can trigger a file download",
          "`browser_take_screenshot`, because it stores images on disk",
        ],
        answer: 1,
        why: "Browser Testing with Playwright quotes the README calling `browser_run_code_unsafe` RCE-equivalent and states plainly that Playwright MCP is not a security boundary — snapshot/click/screenshot are the safe, structured tools.",
        source: "content/automate/playwright.mdx",
      },
      {
        id: "automate-5",
        prompt: "A tester pipes a 10MB+ raw test log directly into `claude -p` via a shell pipe. What does this module say happens?",
        choices: [
          "Claude Code streams it fine since stdin has no size limit",
          "The pipe is silently truncated to only the first 1,000 lines, with no warning printed to stderr",
          "Claude Code converts it to JSON automatically before reading",
          "Piped stdin is capped at 10MB, so a larger log should be written to a file instead",
        ],
        answer: 3,
        why: "Headless & CI states the 10MB cap on piped stdin directly, and recommends writing a larger log to a file and naming that file in the prompt instead of piping it.",
        source: "content/automate/headless.mdx",
      },
      {
        id: "automate-6",
        prompt: "A workflow wants the Claude Code GitHub Action to reply to PR comments without a human writing a workflow-specific prompt each time. Which setup matches that?",
        choices: [
          "Quick setup: run `/install-github-app` from Claude Code in the repo",
          "Manual setup only, since quick setup cannot create interactive workflows",
          "Neither setup supports comment replies; only the `prompt` input can",
          "Installing the GitHub App without adding any workflow file at all",
        ],
        answer: 0,
        why: "GitHub Actions describes quick setup (`/install-github-app`) as installing the app, saving the right secret, and opening a ready PR with the workflow files — after merging it, @claude works in PR/issue comments with no extra prompt wiring.",
        source: "content/automate/github-actions.mdx",
      },
    ],
  },
  {
    topicId: "ai-ml-testing",
    questions: [
      {
        id: "ai-ml-testing-1",
        prompt: "A hallucination test suite reports one blended 'hallucination rate' number instead of separating grounding, external, and consistency failures. What does this module say is lost?",
        choices: [
          "Nothing; a single blended rate is always sufficient for a release gate",
          "The exact temperature setting used during the test run, which cannot be recovered from the report otherwise",
          "The ability to run the suite again on a different model",
          "The distinction of which failure type it is, which changes the fix (prompt vs data vs sampling)",
        ],
        answer: 3,
        why: "Hallucination Detection argues the three failure types have different fixes — a grounding failure is a prompt/retrieval problem, an external failure is a data problem, a consistency failure is a sampling/model problem — so blending them hides which one to act on.",
        source: "content/ai-ml-testing/hallucination-detection.mdx",
      },
      {
        id: "ai-ml-testing-2",
        prompt: "SelfCheckGPT detects likely-false sentences by sampling a model multiple times with no external database. What is this technique's specific blind spot?",
        choices: [
          "If the model gives the same wrong answer every time, the samples agree and nothing is flagged",
          "It cannot run at all against any model that exposes a configurable temperature parameter to the caller",
          "It only works on RAG systems, never on plain chat models",
          "It requires a labeled ground-truth dataset to compute agreement",
        ],
        answer: 0,
        why: "The module's own reasoning: self-consistency needs no ground truth, but a model that is confidently, consistently wrong produces agreeing samples, so the method has nothing to flag — unlike cross-reference validation, which needs an external source, not labels.",
        source: "content/ai-ml-testing/hallucination-detection.mdx",
      },
      {
        id: "ai-ml-testing-3",
        prompt: "In a Promptfoo config, a prompt template, a provider, and a test's `assert` list are changed independently. Why does this separation matter to a tester?",
        choices: [
          "Because Promptfoo requires providers and prompts to live in physically separate YAML config files on disk, never together",
          "Because tightening a check does not change what the model is sent, and prompts can be compared on the same checks",
          "Because `assert` blocks can only reference one provider at a time",
          "Because YAML syntax forbids combining prompts and tests in one file",
        ],
        answer: 1,
        why: "Your First Eval with Promptfoo highlights this separation as the useful idea for testers: `vars` are the input, `assert` is the check, and you can tighten a check or compare two prompts without touching the other parts.",
        source: "content/ai-ml-testing/promptfoo-first-eval.mdx",
      },
      {
        id: "ai-ml-testing-4",
        prompt: "A RAG pipeline's retriever returns the one passage that answers a question, but the generated answer still ignores it and states something unsupported. Which of the four failure modes is this?",
        choices: [
          "Retrieval failure: the right passage was never found",
          "Retrieval gap: no passage contained the answer at all",
          "Generation failure: the passage was included and the answer ignored it",
          "Context mismatch: the right passage was found but never added to the prompt",
        ],
        answer: 2,
        why: "RAG Testing Fundamentals defines generation failure exactly this way — the passage was retrieved and included, but the model's answer disregarded it — distinct from retrieval failure (never found) or a retrieval gap (no passage exists).",
        source: "content/ai-ml-testing/rag-testing-basics.mdx",
      },
      {
        id: "ai-ml-testing-5",
        prompt: "Running both Promptfoo's red team mode and Giskard's `vulnerability_scan` against the same chatbot surfaces an overlapping prompt-injection finding. What does this module say that overlap means?",
        choices: [
          "It is a strong signal, because the two tools use different attack libraries",
          "One of the two tools must have a bug, since results should never agree",
          "It means the chatbot is immune to every other attack category",
          "It means red teaming is unnecessary for this application going forward",
        ],
        answer: 0,
        why: "Red Teaming states that because Promptfoo and Giskard draw on different probe libraries, a finding both surface is a strong signal, while a finding only one surfaces is still worth fixing but shows the limit of one scanner alone.",
        source: "content/ai-ml-testing/red-teaming.mdx",
      },
      {
        id: "ai-ml-testing-6",
        prompt: "A CI eval job reports a failing quality gate but gives no case names or output diffs in the pull request. What does the CI/CD Eval Pipelines module say is wrong with this?",
        choices: [
          "Nothing; a pass/fail status alone is the correct amount of detail for a gate",
          "A failed gate with no explanation is 'a wall'; the report must name cases and show outputs",
          "The gate should never run on every PR, only on a nightly schedule",
          "Eval gates should always report success only, and never failure, so they never block a pull request merge",
        ],
        answer: 1,
        why: "CI/CD Eval Pipelines states plainly that a failed gate with no explanation is a wall, and that the PR report must name the failing cases, show the outputs, and say which metric moved.",
        source: "content/ai-ml-testing/cicd-eval-pipelines.mdx",
      },
    ],
  },
  {
    topicId: "harness",
    questions: [
      {
        id: "harness-1",
        prompt: "An agent session keeps running well past a reasonable number of steps with no sign of stopping. Which Agent SDK option exists specifically to cap this?",
        choices: [
          "`max_turns` / `maxTurns`, which limits the number of turns in the loop",
          "`context window`, which only limits total tokens, not step count",
          "`permission_mode`, which only governs what actions are allowed",
          "`strict`, which only validates tool-call JSON schemas",
        ],
        answer: 0,
        why: "Agent Loop names `max_turns`/`maxTurns` as one of the Agent SDK's two loop limits (the other being a budget limit) specifically to stop a loop that could otherwise run indefinitely and cost a lot.",
        source: "content/harness/agent-loop.mdx",
      },
      {
        id: "harness-2",
        prompt: "A tool is defined with `strict: true` in its schema. What does this guarantee about the model's tool calls?",
        choices: [
          "The model will never choose to call that tool at all",
          "The tool call will always run before any other tool in that turn",
          "The tool's calls always match the declared input schema exactly",
          "The tool result is cached forever and never re-fetched",
        ],
        answer: 2,
        why: "Tool Calling states that adding `strict: true` to a custom tool definition makes Claude's tool calls always match the schema exactly — without it, a call can still be invalid and needs validation.",
        source: "content/harness/tool-calling.mdx",
      },
      {
        id: "harness-3",
        prompt: "A session's context window is nearly full, and Claude Code compacts the conversation into a summary. What is specifically at risk of being lost?",
        choices: [
          "The file contents Claude already wrote to disk",
          "Detailed instructions from early in the conversation that are not in CLAUDE.md",
          "The current working directory path that the session started from, which must be re-read from disk",
          "The model ID currently in use for that session",
        ],
        answer: 1,
        why: "Context Management warns that a compaction summary keeps requests and key code snippets but detailed early instructions can be lost — which is exactly why persistent rules belong in CLAUDE.md, not only in chat history.",
        source: "content/harness/context-management.mdx",
      },
      {
        id: "harness-4",
        prompt: "After Claude edits several files across a session, a tester wants to undo just the code changes but keep the conversation. Which Claude Code feature covers this, and what does it NOT undo?",
        choices: [
          "Git stash; it undoes database writes but not local file edits",
          "Hooks; a PreToolUse hook can retroactively undo any past action",
          "Compaction; running `/compact` restores the exact previous file states and the conversation together",
          "Checkpoints via `/rewind`; they do not undo changes to a remote database or API",
        ],
        answer: 3,
        why: "Checkpointing explains `/rewind` lets you restore code only, chat only, or both, but explicitly cannot undo actions on remote systems like databases, APIs, or deployments — Git remains the tool for permanent history.",
        source: "content/harness/checkpointing.mdx",
      },
      {
        id: "harness-5",
        prompt: "A permission configuration has `Bash(aws *)` in `deny` and also `Bash(aws s3 ls)` in `allow`. Which rule wins for an `aws s3 ls` call?",
        choices: [
          "The allow rule wins here because its specifier is more specific than the broader deny rule's wildcard",
          "Neither rule applies and the call falls back to asking the user",
          "The deny rule wins; Claude Code checks deny before ask and allow, regardless of specificity",
          "The most recently added rule in the settings file always wins",
        ],
        answer: 2,
        why: "Permissions and Sandboxing is explicit that Claude Code evaluates deny, then ask, then allow, and 'the specificity of a rule does not change the order' — so the broad deny rule still blocks the narrower allow.",
        source: "content/harness/permissions-and-sandboxing.mdx",
      },
      {
        id: "harness-6",
        prompt: "An OpenAI Agents SDK tool is marked `needs_approval`. While a person has not yet approved or rejected the pending call, what state is the run in?",
        choices: [
          "It is paused, and `RunResult.interruptions` lists the pending calls",
          "It fails immediately with an unrecoverable error",
          "It proceeds automatically using a default 'approve' decision",
          "It restarts the entire agent run from the very first turn",
        ],
        answer: 0,
        why: "Guardrails explains the human-in-the-loop flow: the run pauses and lists interruptions until a person calls `state.approve(...)` or `state.reject(...)`, then it resumes from the same point — it does not auto-approve or restart from scratch.",
        source: "content/harness/guardrails.mdx",
      },
    ],
  },
  {
    topicId: "foundations",
    questions: [
      {
        id: "foundations-1",
        prompt: "Claude is asked to 'fix the failing tests'. Per this module's own walkthrough, which of these does Claude do LAST in the loop?",
        choices: [
          "Run the tests again to verify the fix actually worked",
          "Search for the related source files before reading them",
          "Read the error output from the first test run",
          "Run the test suite once to see what currently fails",
        ],
        answer: 0,
        why: "How Claude Code Works lists the sequence: run tests, read error output, search for files, read them, edit code, then run tests again to verify — verification is the final step, not an optional extra.",
        source: "content/foundations/how-claude-code-works.mdx",
      },
      {
        id: "foundations-2",
        prompt: "A vague prompt like 'what would you improve in this file?' is explicitly called useful in which situation?",
        choices: [
          "Only in CI pipelines where no human can review the output",
          "When exploring, where you can afford to correct course afterward",
          "Only once a permission mode of bypassPermissions is active",
          "Never; this module says every prompt must name a specific file and check",
        ],
        answer: 1,
        why: "Prompting for QA says a vague prompt is useful specifically for exploration where you can afford to iterate, contrasted with the more specific 'before/after' bug-fix examples that name files and symptoms.",
        source: "content/foundations/prompting.mdx",
      },
      {
        id: "foundations-3",
        prompt: "Per the ISTQB classification this module uses, which test design technique group stays useful even after the implementation changes, as long as required behavior does not?",
        choices: [
          "White-box techniques, since they are tied to the code structure",
          "Experience-based techniques only, since they rely purely on tester intuition and past defects",
          "Black-box (specification-based) techniques, since they use specified behavior only",
          "None of the groups are implementation-independent per this syllabus",
        ],
        answer: 2,
        why: "Test Design with Claude states black-box techniques use the specified behavior, not internal structure, so cases stay useful across implementation changes — the opposite is true of white-box techniques, which work directly on the code.",
        source: "content/foundations/test-design.mdx",
      },
      {
        id: "foundations-4",
        prompt: "Per the eight principles, where should a rule live if it must hold every single time, with no exceptions?",
        choices: [
          "In CLAUDE.md, since it loads at the start of every session",
          "In the prompt itself, repeated at the start of every message",
          "In the skill's description field only",
          "In a hook, since CLAUDE.md is advisory but hooks are deterministic",
        ],
        answer: 3,
        why: "Key Principles states directly: 'Rules in CLAUDE.md, guarantees in hooks' — CLAUDE.md is advisory context, while a hook enforces deterministically regardless of what the model decides.",
        source: "content/foundations/principles.mdx",
      },
      {
        id: "foundations-5",
        prompt: "Branch testing (a white-box technique) is said to 'subsume' statement testing. What does that mean in practice?",
        choices: [
          "Branch coverage and statement coverage are unrelated, separate metrics",
          "Achieving full branch coverage also guarantees full statement coverage",
          "Statement testing must always run before branch testing is attempted",
          "Branch testing replaces the need for any black-box technique",
        ],
        answer: 1,
        why: "Test Design with Claude notes 'branch coverage subsumes statement coverage', meaning full branch coverage implies statement coverage is already satisfied — it says nothing about replacing black-box techniques.",
        source: "content/foundations/test-design.mdx",
      },
    ],
  },
  {
    topicId: "getting-started",
    questions: [
      {
        id: "getting-started-1",
        prompt: "A tester needs to classify thousands of support tickets quickly and cheaply, with no deep multi-step reasoning required. Which current model fits that job per this module?",
        choices: [
          "Claude Opus 5.5, for long-running agentic coding work",
          "Claude Haiku 5.5, built for high-volume, latency-sensitive tasks",
          "Claude Fable 5.2, for demanding long-horizon reasoning",
          "Any model works identically; price and latency do not differ",
        ],
        answer: 1,
        why: "Claude Models describes Haiku 5.5 as 'for high-volume, latency-sensitive tasks such as classification, extraction, and routing' at the lowest price — Opus and Fable target deep agentic/reasoning work instead.",
        source: "content/getting-started/models.mdx",
      },
      {
        id: "getting-started-2",
        prompt: "A tester estimates API cost using the old rule of about 0.75 words per token. What does this module say about that estimate on current models?",
        choices: [
          "It is still accurate, since the tokenizer has not changed since 4.6",
          "It overestimates cost, because newer tokenizers use fewer tokens per word than the older ones did",
          "It underestimates cost, because current models are closer to 0.55 words per token",
          "It only matters for output tokens, never for input tokens",
        ],
        answer: 2,
        why: "Claude Models flags this exact mistake: on current models one token is about 0.55 words, not 0.75, so an estimate using the old rule comes out too low for the real token (and cost) count.",
        source: "content/getting-started/models.mdx",
      },
      {
        id: "getting-started-3",
        prompt: "A tester wants to read an unfamiliar test suite before touching anything, with zero risk of accidental edits. Which permission mode fits, per this module's own suggestion?",
        choices: [
          "`acceptEdits`, so changes can be reviewed with git diff afterward",
          "`bypassPermissions`, for the fastest possible read speed",
          "`dontAsk`, since it still allows pre-approved edits silently",
          "`plan`, which reads and plans but does not edit source",
        ],
        answer: 3,
        why: "Permission Modes suggests exactly this: use `plan` to read requirements or an unfamiliar test suite, reserving `acceptEdits` for when you are actively changing test files and reviewing each diff.",
        source: "content/getting-started/permission-modes.mdx",
      },
      {
        id: "getting-started-4",
        prompt: "In `auto` permission mode, how does Claude Code handle a risky shell command without constantly interrupting the user?",
        choices: [
          "A background classifier reviews actions like shell commands before they run",
          "It silently skips any command it considers risky with no record",
          "It always escalates to `bypassPermissions` automatically for speed",
          "It requires a hook to be installed before `auto` mode can run at all",
        ],
        answer: 0,
        why: "Permission Modes describes `auto` as running everything 'with background safety checks' — a classifier reviews risky actions before they run, which is different from silently skipping them or requiring a hook.",
        source: "content/getting-started/permission-modes.mdx",
      },
      {
        id: "getting-started-5",
        prompt: "Which account type does this module say is required before Claude Code can be used at all?",
        choices: [
          "The free claude.ai plan is sufficient for the CLI",
          "Only a Console account works for the CLI; Pro, Max, Ultra, Team, and Enterprise plans are not supported",
          "A Pro, Max, Ultra, Team, Enterprise, or Console account (or a third-party API provider)",
          "No account is required if Claude Code runs fully offline",
        ],
        answer: 2,
        why: "Install Claude Code states the free claude.ai plan does not include Claude Code, and lists Pro/Max/Ultra/Team/Enterprise/Console accounts or a third-party API provider (Bedrock, Google, Microsoft Foundry) as the valid paths.",
        source: "content/getting-started/setup.mdx",
      },
    ],
  },
  {
    topicId: "configure",
    questions: [
      {
        id: "configure-1",
        prompt: "A CLAUDE.md file says 'Never modify .env files', yet Claude edits one anyway during a task. What does this module say explains that?",
        choices: [
          "This is a bug; CLAUDE.md rules are supposed to be strictly enforced",
          "The rule only applies to files that sit outside the current working directory tree at session start",
          "CLAUDE.md is delivered as a user message, so compliance is a request, not a guarantee",
          "CLAUDE.md rules only apply when a hook explicitly references them",
        ],
        answer: 2,
        why: "CLAUDE.md & Memory states Claude Code delivers CLAUDE.md content as a user message after the system prompt, with no guarantee of strict compliance — exactly why the page recommends a PreToolUse hook for a hard block.",
        source: "content/configure/claude-md.mdx",
      },
      {
        id: "configure-2",
        prompt: "Two CLAUDE.md files exist: one at the project root and one in `~/.claude/`. How does Claude Code combine them at session start?",
        choices: [
          "Only the file closest to the working directory is loaded at session start; the rest are silently ignored",
          "The user-level file always overrides the project-level file entirely",
          "It picks randomly between the two if both exist",
          "It concatenates every file found, from the filesystem root down to the working directory",
        ],
        answer: 3,
        why: "CLAUDE.md & Memory explains Claude Code concatenates every CLAUDE.md/CLAUDE.local.md file it finds, ordered from the root down to the working directory — one file does not override another.",
        source: "content/configure/claude-md.mdx",
      },
      {
        id: "configure-3",
        prompt: "A settings.json file is committed to source control with a trailing comma after the last key. What happens?",
        choices: [
          "It is a syntax error, because settings files are strict JSON with no comments or trailing commas",
          "Claude Code silently strips the comma and loads the file",
          "The trailing comma is silently ignored, but only inside `.claude/settings.local.json`, not the shared project file",
          "Claude Code auto-converts it to YAML to recover",
        ],
        answer: 0,
        why: "Settings & the .claude Folder states plainly that settings files are strict JSON, and a `//` comment or a trailing comma is a syntax error — there is no silent recovery described.",
        source: "content/configure/settings.mdx",
      },
      {
        id: "configure-4",
        prompt: "A team wants everyone in a repo to get the same permission rules automatically when they clone it. Which settings scope achieves that?",
        choices: [
          "`~/.claude/settings.json`, since it applies to all of one person's projects",
          "`.claude/settings.json`, the shared project scope, committed to the repo",
          "`.claude/settings.local.json`, since it is specific to one project",
          "`~/.claude.json`, since it holds account-wide configuration",
        ],
        answer: 1,
        why: "Settings & the .claude Folder lists `.claude/settings.json` as the 'Shared project' scope that affects everyone working in the folder once it is committed — the local and user scopes are explicitly personal, not shared.",
        source: "content/configure/settings.mdx",
      },
      {
        id: "configure-5",
        prompt: "Auto memory and a CLAUDE.md file differ in who writes them and whether they are shared. Which statement matches this module?",
        choices: [
          "Auto memory is written by Claude and stays machine-local; CLAUDE.md is written by you and can be shared",
          "Both auto memory and CLAUDE.md are written by Claude and both are shared with the team through source control",
          "CLAUDE.md is written by Claude; auto memory is written by the user",
          "Neither can be shared across machines under any configuration",
        ],
        answer: 0,
        why: "CLAUDE.md & Memory's comparison table is explicit: CLAUDE.md is written by you and can live in the project (shared via source control), while auto memory is written by Claude and stored machine-locally, not shared with the team.",
        source: "content/configure/claude-md.mdx",
      },
    ],
  },
  {
    topicId: "case-study",
    questions: [
      {
        id: "case-study-1",
        prompt: "In the practice workspace's bug hunt, code-reading predictions came before a skill and a reviewer agent existed. What changed once the `find-bug` skill and `qa-reviewer-agent` were added?",
        choices: [
          "The hunt stopped using code reading altogether in favor of only running the app",
          "Bug reports no longer needed any human approval before filing",
          "The reviewer agent began writing the bug reports directly itself, bypassing the main session entirely",
          "Code-reading guesses were replaced entirely by a PASS/BLOCKED review gate before bugs were reported",
        ],
        answer: 3,
        why: "Bug Hunting with a Review Gate's timeline shows code-reading guesses (the limits report, the cash-in hunt) coming first, then the `find-bug` skill plus a hook, then the `qa-reviewer-agent` adding a PASS/BLOCKED gate before the Send Money bugs were reported.",
        source: "content/case-study/bug-hunt.mdx",
      },
      {
        id: "case-study-2",
        prompt: "The workspace's blast-radius report for PR #8 came directly after which step in the chain?",
        choices: [
          "The seven `pr-review` reports, one per original issue",
          "The very first bug-hunt code-reading guess, before any issue existed",
          "The k6 performance test run against the API",
          "The Playwright suite execution in the `web/` folder",
        ],
        answer: 0,
        why: "From Issue to Reviewed PR's own diagram places `blast-radius` right after the seven `pr-review` reports (SM-*_review.md) and before the test charters/test cases/test run stage that follows.",
        source: "content/case-study/pr-review.mdx",
      },
      {
        id: "case-study-3",
        prompt: "The workspace's own review of its setup found a subagent using MCP tool names for the wrong server. What impact level did the tutorial assign this mistake?",
        choices: [
          "Low, since it only affects cosmetic output formatting and never changes what a test does",
          "High, alongside a hook that auto-allowed destructive git commands",
          "Medium, the same as a pinned full model ID",
          "This mistake was not found; only hook issues were listed",
        ],
        answer: 1,
        why: "What to Fix in the Setup's table grades 'MCP tool names with the wrong server name' as High impact, in the same tier as a hook auto-allowing destructive git commands and a database server with unwarranted write access.",
        source: "content/case-study/lessons.mdx",
      },
      {
        id: "case-study-4",
        prompt: "The practice workspace is split into a root folder, `api/`, and `web/`. Where do the Playwright end-to-end tests live?",
        choices: [
          "In `api/qa-findings/`, alongside the bug reports",
          "In the root `.claude/` folder, alongside the skills",
          "In `web/e2e/`, alongside the web app itself",
          "In `api/.artifacts/`, alongside the generated reports",
        ],
        answer: 2,
        why: "The Practice Project's own folder table places 'the web app and the Playwright suite in `e2e/`' under `web/`, distinct from `api/`'s bug reports (`qa-findings/`) and generated reports (`.artifacts/`).",
        source: "content/case-study/overview.mdx",
      },
      {
        id: "case-study-5",
        prompt: "A reviewer subagent in the practice workspace is given the role of judging bug reports it did not write. Why does this module say that independence matters?",
        choices: [
          "Because an independent reviewer subagent always costs measurably fewer tokens than the original writer agent",
          "Because only an independent reviewer is allowed to use the Bash tool",
          "Because the writer agent is not permitted to see its own code at all",
          "Because a reviewer in the same context as the writer is swayed by the reasoning that produced the work",
        ],
        answer: 3,
        why: "Bug Hunting with a Review Gate (and the setup notes) treat a fresh, read-only reviewer as the fix for 'the writer reviews its own work' — a reviewer sharing context with the writer is swayed by its reasoning, not an independent judge.",
        source: "content/case-study/bug-hunt.mdx",
      },
    ],
  },
  {
    topicId: "ai-agents",
    questions: [
      {
        id: "ai-agents-1",
        prompt: "Claude's response comes back with `stop_reason: \"tool_use\"`. What must happen next in the loop, per this module?",
        choices: [
          "The harness runs the tool and sends the result back as a `tool_result` block",
          "The loop ends immediately, since `tool_use` always means the task is complete",
          "The model is asked to retry the exact same turn from scratch",
          "The conversation context is cleared before the next turn begins",
        ],
        answer: 0,
        why: "The LLM Decides explains `tool_use` means Claude wants a tool run; your code runs it and returns a `tool_result` block — the loop only ends on a response with no tool calls, which `tool_use` is not.",
        source: "content/ai-agents/llm-decides.mdx",
      },
      {
        id: "ai-agents-2",
        prompt: "An agent run hits its configured `max_turns` limit before the model produced a final, tool-call-free answer. Which of the three stop-check exits does this represent?",
        choices: [
          "Done, because a limit is treated the same as a natural finish",
          "Limit hit, a distinct exit from a clean 'done' or an outright error",
          "Error, since reaching any hard limit is always classified as a crash",
          "There is no such thing as a 'limit hit' exit in this model",
        ],
        answer: 1,
        why: "The Stop Check names exactly three exits: done, limit hit, and error — a turn/budget/recursion limit being reached is its own category, separate from the model voluntarily finishing or the run failing outright.",
        source: "content/ai-agents/stop-check.mdx",
      },
      {
        id: "ai-agents-3",
        prompt: "An agent seems to 'remember' a decision from 3 turns ago in the same session. Per this module, what actually explains that?",
        choices: [
          "The model has persistent memory across all requests by default",
          "The decision was saved to a long-term memory store automatically, with no design or configuration needed",
          "Turns before the 3rd are deleted, so only the recent ones could matter",
          "The harness re-sends the accumulating context window on every call; the model itself is stateless",
        ],
        answer: 3,
        why: "Memory is explicit that the Messages API is stateless and the context window (short-term memory) does not reset between turns in a session — so the harness, not the model, is what makes the agent appear to remember.",
        source: "content/ai-agents/memory.mdx",
      },
      {
        id: "ai-agents-4",
        prompt: "A support agent needs to recall a customer's preference across sessions that happen days apart. Which mechanism does this module say that requires?",
        choices: [
          "A larger context window alone, since 1M tokens is enough to hold everything",
          "Nothing extra; short-term memory already persists across sessions by default, so no store is needed",
          "Long-term memory: a store outside the window that is written to and read back later",
          "A higher `max_turns` setting so the session itself never ends",
        ],
        answer: 2,
        why: "Memory distinguishes short-term memory (the context window, gone once the session truly resets) from long-term memory, a store the agent writes facts to and reads back in a later session — exactly the cross-session case described.",
        source: "content/ai-agents/memory.mdx",
      },
      {
        id: "ai-agents-5",
        prompt: "When Claude Code's context window nears its limit mid-session, what does this module say happens to older messages?",
        choices: [
          "They are deleted outright with no summary kept at all",
          "They are compacted into a summary, which can lose detailed early instructions",
          "They are moved to long-term memory automatically and restored on request",
          "The session is forced to end and a brand-new one must be started",
        ],
        answer: 1,
        why: "Memory's explanation of compaction matches Context Management: older history is summarized to free space, and specific instructions from early in the conversation can be lost in that process — not deleted with zero trace, and not auto-archived to long-term memory.",
        source: "content/ai-agents/memory.mdx",
      },
    ],
  },
  {
    topicId: "ai-engineering",
    questions: [
      {
        id: "ai-engineering-1",
        prompt: "A RAG chunk reads 'Sales went up 3% from the quarter before' with no company or quarter named. What problem does this illustrate, and what does Anthropic's fix add?",
        choices: [
          "An embedding model bug; the fix is to switch to BM25 exclusively and drop the vector index",
          "Chunks losing their surrounding context; Contextual Retrieval adds a short chunk-specific context before indexing",
          "A prompt injection risk introduced by the chunk text; the fix is to deny all read access to the vector database and its index",
          "A tokenizer limit; the fix is to shorten the chunk to one sentence so it fits one token window",
        ],
        answer: 1,
        why: "RAG Basics names this exact example and Anthropic's Contextual Retrieval fix, which adds 50-100 tokens of chunk-specific context before indexing and measurably cut retrieval failure rates in Anthropic's own tests.",
        source: "content/ai-engineering/rag-basics.mdx",
      },
      {
        id: "ai-engineering-2",
        prompt: "An embedding-based search misses an exact match for the error code `TS-999`. Which complementary technique does this module recommend running alongside embeddings?",
        choices: [
          "A larger embedding model with more dimensions to fix the miss",
          "Increasing the chunk size until the whole document is one chunk",
          "BM25, an older exact-word ranking method, merged with the embedding results",
          "Removing the error code from the corpus so it cannot be searched at all",
        ],
        answer: 2,
        why: "RAG Basics notes embeddings find similar meaning but can miss exact matches like error codes, and recommends running BM25 (which matches exact words) alongside embeddings and merging the results.",
        source: "content/ai-engineering/rag-basics.mdx",
      },
      {
        id: "ai-engineering-3",
        prompt: "Two engineers disagree on whether an AI feature is 'good'. One wants a code-based grader, the other an LLM-as-judge. Per this module, what is each one's main weakness?",
        choices: [
          "Code graders are fast but lack nuance for complex judgments; LLM judges need testing for reliability first",
          "Code graders are slow and expensive to run at scale; LLM judges are always perfectly reliable once configured",
          "Both are equally unreliable and only human grading should ever be used",
          "LLM judges cannot be used at all until a labeled dataset exists",
        ],
        answer: 0,
        why: "Model Evaluation's grader comparison gives exactly this trade-off: code graders are fastest and most reliable but have no nuance for complex judgments, while LLM graders are flexible but must be validated for reliability before trusting them.",
        source: "content/ai-engineering/model-evaluation.mdx",
      },
      {
        id: "ai-engineering-4",
        prompt: "A context-engineering review notices accuracy degrading as a session's token count keeps growing, even though the window is far from its hard limit. What is this phenomenon called?",
        choices: [
          "Prompt injection",
          "Model drift",
          "Token starvation",
          "Context rot",
        ],
        answer: 3,
        why: "Context Engineering names this directly as 'context rot': as token count grows, accuracy and recall go down, which is why the guiding rule is to use the fewest tokens carrying the most useful signal, not just whatever fits.",
        source: "content/ai-engineering/context-engineering.mdx",
      },
      {
        id: "ai-engineering-5",
        prompt: "An eval dataset for a support bot includes only typical, well-formed customer questions. What gap does this module say that leaves?",
        choices: [
          "Nothing is missing; typical, well-formed inputs alone are sufficient for any reliable production eval dataset",
          "The dataset is already too large and should be trimmed further",
          "Edge cases like missing/irrelevant input, very long input, and harmful input are not mirrored",
          "LLM graders cannot score typical questions, only edge cases",
        ],
        answer: 2,
        why: "Model Evaluation's dataset-building advice is to mirror real use 'plus edge cases: missing or irrelevant input, very long input, harmful input, and cases where even humans disagree' — a typical-only dataset misses exactly those.",
        source: "content/ai-engineering/model-evaluation.mdx",
      },
    ],
  },
  {
    topicId: "sdet",
    questions: [
      {
        id: "sdet-1",
        prompt: "A tester wants to confirm the database actually stored the right total after a UI shows 'Order placed'. Which SQL clause lets them find a customer's order with no matching shipment row?",
        choices: [
          "An INNER JOIN between orders and shipments",
          "A WHERE clause that compares the two tables' key columns directly with `=`, with no join keyword at all",
          "A LEFT JOIN from orders to shipments, filtering where the shipment side is NULL",
          "A GROUP BY on the orders table alone, with no join at all",
        ],
        answer: 2,
        why: "SQL with MySQL explains that in a LEFT JOIN, an unmatched left row gets NULL on every right-side column — exactly how you find rows with no counterpart in another table, which an INNER JOIN would simply exclude.",
        source: "content/sdet/sql-mysql.mdx",
      },
      {
        id: "sdet-2",
        prompt: "A query checks `WHERE discount_code = NULL` to find rows with no discount code, and gets zero rows back even though some exist. Why?",
        choices: [
          "The column must be renamed before NULL comparisons will work",
          "MySQL requires NULL values to always be quoted as the literal string `\"NULL\"` in every comparison",
          "The query is correct; the table simply has a caching bug",
          "NULL cannot be tested with `=`; a comparison with NULL itself gives NULL, so use IS NULL instead",
        ],
        answer: 3,
        why: "SQL with MySQL states directly that NULL cannot be tested with `=`, `<`, or `<>` since any comparison with NULL gives NULL — the correct test is `IS NULL` / `IS NOT NULL`.",
        source: "content/sdet/sql-mysql.mdx",
      },
      {
        id: "sdet-3",
        prompt: "A Postman test script needs to assert that a response's status code is 201. Which pattern does this module show for writing that check?",
        choices: [
          "A raw `console.log` statement with no test wrapper required",
          "A `pm.test(...)` block using `pm.expect(...)` for the assertion",
          "Editing the request URL to include the expected status code",
          "A separate Postman collection is required for every status code",
        ],
        answer: 1,
        why: "API Testing with Postman shows `pm.test` defining a named test and `pm.expect` making the assertion inside it — this is the standard pattern for any response check, including a status-code check.",
        source: "content/sdet/api-testing-postman.mdx",
      },
      {
        id: "sdet-4",
        prompt: "A Playwright test clicks a button that is present in the DOM but currently covered by a loading overlay. What happens?",
        choices: [
          "Playwright's actionability check fails because the element is covered, and the action times out",
          "The click succeeds instantly since the element exists in the DOM",
          "Playwright clicks straight through the covering overlay automatically, since the overlay is only cosmetic",
          "The test silently skips the click with no error reported",
        ],
        answer: 0,
        why: "UI Automation with Playwright lists 'not covered by other elements' as one of the actionability conditions `locator.click()` must pass; if it is covered, the check does not pass in time and the action fails with a TimeoutError.",
        source: "content/sdet/playwright-ui.mdx",
      },
      {
        id: "sdet-5",
        prompt: "Two Playwright tests run against the same demo app in the same test file. Why does one test's login session not leak into the other, per this module?",
        choices: [
          "Playwright deletes the entire browser profile between every single action",
          "Tests in the same file always share one context by design, with no isolation unless you add fixtures",
          "Isolation only applies across different files, never within one file",
          "Each test runs in its own isolated browser context with separate storage and cookies",
        ],
        answer: 3,
        why: "UI Automation with Playwright states each test runs in its own browser context — 'a clean, incognito-like profile' with its own local storage, session storage, and cookies — which is what keeps two tests' pages isolated from each other.",
        source: "content/sdet/playwright-ui.mdx",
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
