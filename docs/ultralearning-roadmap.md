# The 80/20 Ultralearning Roadmap

This is the structured audit and tier classification behind the app's **Ultralearning** feature
(`/ultralearning/`, extending the existing `/dashboard/`). The runtime data this document describes
lives in `lib/ultralearning/topics.ts` (the single source of truth — if the two ever disagree, the
code wins). The companion files are:

- `lib/ultralearning/topics.ts` — the 23-topic audit and tier classification (this document, as data)
- `lib/ultralearning/mastery.ts` — the mastery + spaced-repetition model (pure functions)
- `lib/ultralearning/quizzes.ts` — the active-recall quiz bank for every Tier 1/2 topic
- `lib/ultralearning/ui.ts` / `lib/bn/ultralearning.ts` — the English/Bangla UI strings
- `components/pages/UltralearningPage.tsx`, `components/ultralearning/*` — the UI
- `app/(site)/ultralearning/page.tsx` — the route

## 1. Method: what counts as a "topic" here

The site already groups every one of its 320 content pages into 23 folders/modules — the 7 tutorial
groups (`getting-started`, `foundations`, `configure`, `extend`, `automate`, `case-study`,
`agentic-qa`), `linux`, `fundamentals`, and the 14 flat modules (`system-design`, `architecture`,
`course`, `k6`, `ai-engineering`, `harness`, `ai-skills`, `ai-concepts`, `agent-memory`, `ai-agents`,
`ai-ml-testing`, `devops`, `security`, `sdet`). This is the exact grouping the dashboard already uses
in `readByModule()` (`lib/dashboard-data.ts`) and `CONTENT_PAGES["dir"]` (`lib/reading-state.ts`), so
"topic" in this audit = one of those 23 groups. This keeps the tier model directly wired into the
app's existing progress tracking instead of inventing a second, incompatible taxonomy.

Within each topic, the per-lesson detail (which pages, what each teaches) is already maintained by
that topic's own `lib/<topic>/topics.ts` (or `chapters.ts` / `stages.ts` / `cases.ts`) registry and by
the existing `lib/ai-roadmap/roadmaps.ts` stage breakdown for the 8 AI modules — this document does
not duplicate that page-by-page detail, it adds the *learning layer* on top: tier, why, prerequisites,
exercise, mastery bar, effort, and overlap notes.

## 2. Tier classification (by real impact, not an arbitrary split)

Classification criterion: how much daily, practical leverage a topic gives an **AI-ready QA/SDET
engineer** who builds agentic QA workflows, automates web/mobile/API/backend testing, and tests
RAG/LLM/agent systems — not how large or deep the module is on its own.

| Tier | Meaning | Topics | Count |
|---|---|---|---|
| 1 — Critical | Daily-driver skills; master these first | `agentic-qa`, `extend`, `automate`, `ai-ml-testing`, `harness` | 5 |
| 2 — Important | Used often, right after Tier 1 | `foundations`, `getting-started`, `configure`, `case-study`, `ai-agents`, `ai-engineering`, `sdet` | 7 |
| 3 — Supporting | Learn on demand, when a task needs it | `fundamentals`, `linux`, `ai-skills`, `ai-concepts`, `agent-memory`, `devops`, `security`, `k6` | 8 |
| 4 — Specialization | Defer until a real need appears | `system-design`, `architecture`, `course` | 3 |

Tiers 1+2 = 12/23 topics (~52%) are marked `essential: true` — a deliberately generous "20/80" in the
Pareto sense of *effort* (the tier-1/2 topics are a minority of total page count — `ai-ml-testing`
alone is 47 of 320 pages, the single biggest module, and sits in Tier 1 precisely because it is the
direct answer to "how do I test AI systems"). The counts above are not forced into a round 20/30/30/20;
they reflect the actual judgment calls in `lib/ultralearning/topics.ts`, each with a documented `why`.

### Full per-topic record

See `lib/ultralearning/topics.ts` for the machine-readable version (also rendered live at
`/ultralearning/`). Every topic has: `why`, `understand[]`, `doAction[]`, `prerequisites[]`,
`exercise`, `masteryCriteria`, `effortHours`, and an optional `overlaps` note. Summary:

**Tier 1 — Critical**
- **Agentic QA** — the job itself: requirement analysis → blast-radius test design → execution → a
  multi-agent QA system. Prereqs: Foundations, Extend. ~20h.
- **Extend** (Skills, Subagents, Hooks, MCP, Plugins) — the primitives every agentic workflow is built
  from. Prereqs: Foundations, Configure. ~14h.
- **Automate** (Headless/CI, GitHub Actions, Playwright) — turns agent output into a repeatable,
  reviewable pipeline. Prereq: Extend. ~16h.
- **AI/ML Testing** — the largest module (47 pages): prompts, evals, hallucination detection, RAG,
  agents, red teaming, CI eval gates. Prereqs: AI Concepts, AI Agents. ~40h.
- **AI Harnesses** — the mental model for debugging *why* an agent did what it did: loop, tool
  calling, context, checkpoints, permissions, guardrails. Prereq: AI Agents. ~8h.

**Tier 2 — Important**
- **Foundations**, **Getting Started**, **Configure** — the base every Tier 1 topic assumes (~15h
  combined).
- **Case Study** — the dMoney practice project: Tier 1 skills rehearsed end to end. ~12h.
- **How AI Agents Work** — the conceptual loop, a short (10-page) module with outsized leverage as a
  prerequisite for Harness and AI/ML Testing. ~6h.
- **AI Engineering** — how AI systems are actually built (RAG, agents, evals, observability), so a
  tester can ask the right questions. ~18h.
- **SDET Roadmap** — the full-stack generalist backbone (API testing, JS/TS, SQL, backend/frontend,
  CI/CD); most of its 20 steps link into modules already covered elsewhere. ~30h.

**Tier 3 — Supporting** (learn when a task needs it)
- **Fundamentals**, **Linux**, **AI Skills**, **AI Concepts**, **Agent Memory**, **DevOps & Cloud**,
  **Security Testing**, **k6** — real, frequent value, but not the daily lever. `AI Concepts` in
  particular is a 9-term glossary that compactly restates `ai-agents` + `harness` + `ai-ml-testing`;
  use it to review fast, not to learn first.

**Tier 4 — Specialization** (defer until a real need creates the demand)
- **System Design (Case Studies)**, **System Architecture Foundations**, **System Design Course** — the
  deepest, most theory-heavy material on the site; excellent for interviews and architecture reviews,
  lowest immediate payoff for day-to-day agentic QA work.

## 3. Duplicate / overlapping content — consolidation notes (nothing deleted)

The AI modules overlap by design (they serve different depths of the same ideas). Rather than merging
or deleting any content, the roadmap tells the learner which order removes the redundancy:

1. **`ai-concepts` → `ai-agents`/`harness` → `ai-engineering` → `ai-ml-testing`.** `ai-concepts` is a
   9-term glossary; `ai-agents` and `harness` explain the loop and its wrapper in depth; `ai-engineering`
   is how you'd build the system; `ai-ml-testing` is how you test it. Reading them in this order avoids
   re-learning the agentic-loop primer four times.
2. **`agentic-qa` ↔ `case-study`.** `agentic-qa` teaches the concepts (roles, blast radius, charters,
   multi-agent design); `case-study` is the fully worked example of the same workflow on one real
   codebase (dMoney). Read `agentic-qa` for the "what and why", `case-study` to see it run.
3. **`sdet` ↔ almost everything else.** The SDET Roadmap is mostly a curated **sequence of links** into
   other modules (`linux`, `k6`, `architecture`, `course`, `devops`, `security`, `interview`) — its own
   net-new content is API testing (Postman), JS/TS for testers, SQL, and the practice backend/frontend.
   Treat it as the index, not a fifth copy of those modules.

## 4. The Ultralearning techniques applied

- **Metalearning** — this document itself: map the terrain (23 topics), rank by real leverage, before
  drilling into any one of them.
- **Focus & directness** — the exercises are hands-on against the dMoney practice app, real CI jobs,
  and real eval tools (Promptfoo/DeepEval), not abstract reading.
- **Drill** — the quiz bank (`lib/ultralearning/quizzes.ts`) isolates the specific sub-skills of each
  Tier 1/2 topic into short, answerable questions.
- **Retrieval & feedback** — the quiz engine scores every attempt immediately (`scoreQuiz`), and only a
  passing score advances mastery — never a page visit.
- **Retention (spaced repetition)** — every mastered topic is scheduled for review at **same-day, +1,
  +3, +7, +30 days** (`REVIEW_INTERVALS_DAYS` in `lib/ultralearning/mastery.ts`); a failed review resets
  the topic to same-day (it stays "mastered" but is flagged for re-study).
- **Experimentation** — every topic's `exercise` field asks the learner to build or break something
  real (a skill, a RAG pipeline, a CI job, a scan report) rather than just read.

## 5. How mastery, spaced repetition, and weak areas are modeled and persisted

- **"Read" vs "mastered" are different signals.** "Read" already exists: `page-read` in
  `localStorage` via `lib/reading-state.ts`. "Mastered" is new: a `TopicMastery` record is only created,
  and `masteredAt` only set, after a quiz attempt scores at or above the pass threshold
  (`DEFAULT_PASS_SCORE = 70`, in `lib/ultralearning/mastery.ts::recordQuizResult`). Visiting every page
  of a topic has **no effect** on its mastery record.
- **Storage.** One JSON blob at the `ultralearning-mastery` localStorage key (`MASTERY_KEY`), following
  the same `createStorageStore`/`useSyncExternalStore` pattern as every other progress store in the app
  (`lib/prep/store.ts`, `components/reading/useReadingState.ts`). It is registered in
  `PROGRESS_KEYS` (`lib/reading-state.ts`) so the existing dashboard **Export** and **Reset** buttons
  already include/clear it — no second export/reset mechanism was built.
- **Spaced repetition.** `REVIEW_INTERVALS_DAYS = [0, 1, 3, 7, 30]`. The first pass schedules a
  same-day review (`reviewStage: 0`); each subsequent passing review attempt advances `reviewStage`
  (capped at the last interval); a failing review resets `reviewStage` to 0 without un-mastering the
  topic. `dueForReview(state, now)` returns topics whose `nextReviewAt` has arrived, oldest first.
- **Quiz engine.** `lib/ultralearning/quizzes.ts` has a multiple-choice quiz (2-5 questions) for every
  Tier 1/2 topic, grounded in that topic's own real description/content (not invented facts).
  `scoreQuiz()` is pure (0-100); `components/ultralearning/QuizCard.tsx` is the UI, and
  `components/ultralearning/useMastery.ts` is the hook that submits a score into the mastery store.
- **Weak-area analytics.** `weakAreas(state, now)` flags a topic as weak for one of three reasons:
  `low-score` (never passed), `not-mastered-but-studied` (2+ attempts, still failing), or `overdue`
  (a scheduled review more than 3 days late). Surfaced on both `/dashboard/` (a compact summary card)
  and `/ultralearning/` (the full list, linking straight to the topic's quiz).
- **Analytics.** `masteryDistribution()` (mastered/in-progress/not-started counts) and
  `tierCompletionPercent()` (percent of a tier's topics mastered) drive the dashboard's tier-completion
  bars; both are pure functions tested in `tests/ultralearning.test.ts`.

## 6. What was preserved

- No existing route, component, test, or localStorage key was removed or renamed.
- i18n: `ULTRALEARNING_UI` has a full Bangla twin (`lib/bn/ultralearning.ts`), checked by the existing
  `tests/i18n.test.ts` shape-equality test (now also covering this module).
- The existing `/dashboard/` page keeps every original section; the only change is one additional
  "Ultralearning" summary section (mastery counts, due-for-review count, weak-area count, and a link to
  `/ultralearning/`) and two new imports.
- `PROGRESS_KEYS`, `sitemapPaths()`, `tests/reading-state.test.ts`, and `tests/sitemap.test.ts` were
  updated to include the one new key/route — the literal counts they assert changed from
  13→14 keys and 349→350 routes, reflecting the new (additive) key/route, not a behavior regression.
