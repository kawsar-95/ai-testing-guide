# Implementation and regression report: the 80/20 learning system

Both apps now share one learning layer: four tiers, a transparent priority score, nine-step guides for Tier 1, quizzes that cannot be passed by guessing, and spaced repetition that cramming cannot beat.

- Testing guide: `/ultralearning/` (23 topics). Source: `lib/ultralearning/`.
- Roadmap: `/dashboard/learning/` and `/bn/dashboard/learning/` (38 topics). Source: `src/data/ultralearning*.ts`, `src/lib/priority.ts`.
- Written plans: `docs/ultralearning-roadmap.md` in each repo. Audits: `docs/learning-system/audit-*.md` in each repo.

## What each app has now

| Need | Testing guide | Roadmap |
| --- | --- | --- |
| Tiers 1 to 4, essential vs optional | 23 topics, 5 / 7 / 8 / 3 | 38 topics, 7 / 12 / 12 / 7 |
| Priority score with reasons | Yes: relevance 30%, frequency 20%, impact 30%, dependency 20% | Same formula |
| Difficulty kept out of the score | Yes, shown as its own rating | Yes |
| Nine-step guides | 5 Tier 1 topics | 7 Tier 1 topics |
| Drills (basic, intermediate, advanced) | Inside each guide | Inside each guide |
| Active recall | 5 questions per guide, answers hidden | Same |
| Quiz with reasons and sources | 57 questions, each cites a real file | 89 questions, each cites a real file |
| Mastery bar | 80% quiz score, enforced by the engine | 80% quiz score |
| Spaced repetition | Same day, 1, 3, 7, 30 days; an early pass changes nothing | Same, through `applyReviewAttempt` |
| Weak areas, due list, analytics | Yes | Yes |
| English and Bangla, offline, themes, progress | Kept | Kept |

## Problems found and fixed

1. **Quizzes could be passed without knowing anything.** In the testing guide, 82% of correct answers were option B, and the correct option was the longest in 92% of questions. "Always pick the longest" passed almost every topic. Both banks are rewritten. Now no fixed-position or length strategy reaches the pass mark on any topic. A test enforces this.
2. **Cramming moved the review ladder.** Ten quick passes could reach the 30-day stage. Now a pass moves the ladder only when the review is due, and only one stage at a time. A failed review always resets.
3. **The pass mark was 70 while the cards said 80.** The engine now enforces 80 (testing guide).
4. **The roadmap build failed.** Next 16.4.3 stops the build on a security advisory. The roadmap now uses Next 16.4.6, the same as the testing guide.
5. **`npm test` failed with Node 22.22 here.** It cannot run `.ts` tests. All results below use Node 26.12.1 (`~/.hermes/tools/node-26.12.1-linux-x64`).
6. Learner-facing text said "the mission". It now names the target skills.

## Duplicate and unneeded content (links kept, nothing deleted)

Full tables are in section 3 and 4 of each audit. The main points:

- **Testing guide.** Seven AI modules explain the agent loop, guardrails, observability and evals up to eight times with no cross-links. Playwright is taught in six places. The system-design and course pages already avoid duplicates through link entries; keep that pattern.
- **Roadmap.** `ai-engineering-book` (17 sections) re-teaches about nine other Parts in a more academic style. Part 5 splits RAG query fusion across two sections.
- **Low value for this learner.** Multimodal and image generation, fine-tuning, consumer AI tools, a CNCF survey, geohashing.
- **Each topic has an `overlaps` or `consolidation` note** that says which page to read first.

## Gaps, and how the two apps fit together

- The roadmap has no Playwright, no API test tooling, no Agent Skills and no Claude Code hooks. The testing guide covers these (`automate`, `extend`, `agentic-qa`, `sdet`).
- The testing guide has no coding-agent testing, no API contract testing, no accessibility or visual testing, and no flaky-test management.
- Suggested order: testing guide Tier 1 (`foundations` → `extend` → `agentic-qa` → `automate` → `harness` → `ai-ml-testing`), with roadmap Tier 1 (`llm-fundamentals` → `11-llm-engineering` → `13-tools-and-protocols` → `evaluation-engineering`) as the theory behind it. The prerequisite lists in each topic give the exact order.
- The gaps above are listed, not filled. Writing new Playwright or API-testing lessons is a separate piece of content work.

## Evidence

All numbers come from the runs on 2026-12-02, Node 26.12.1.

| Check | Testing guide | Roadmap |
| --- | --- | --- |
| `npm test` | 3167 of 3167 pass | 306 of 306 pass |
| `npx tsc --noEmit` | clean | clean |
| `npm run lint` | no lint script in this repo | clean |
| `npm run build` | exit 0 | exit 0 |
| Pages with guides in built HTML | `/ultralearning/`: 5 guides, 23 priority blocks | `/dashboard/learning/`: 7 guides |

New or extended tests:

- Priority score: weights sum to 1, difficulty ignored, dependency from the graph, each topic has its own written reasons, tier means fall from tier to tier.
- Guides: every Tier 1 topic has nine steps, official https sources and a check date.
- Quiz integrity: position spread, length bias, know-nothing strategies, a real source file per question.
- Spaced repetition: no gaming by cramming, one stage per pass, full ladder.

## Limits you should know

- Guides are English only. The page labels are in Bangla.
- Mastery is a quiz score of 80% or more. The exercise and project steps are not checked by the app. They are self-checked with a "done when" line.
- Guide code samples were run offline with fake models. The `claude -p`, hook registration and GitHub Action snippets were checked against the docs but not run.
- Facts in the guides were checked against official docs on 2026-12-01. Re-check them when the tools change.
- The priority ratings are judgments with written reasons. The scores come from the formula, but the 1-to-5 ratings are not measured data.
- Progress is stored in the browser (`localStorage`). There is no server and no sync between devices.
