# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A static educational site that teaches QA engineers and SDETs how to use Claude AI for software testing. The owner is [kawsar-95](https://github.com/kawsar-95).

| Part | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styles | Tailwind CSS 4 and the design tokens in `app/globals.css` |
| Content | MDX through `@next/mdx`, with `remark-gfm`, `rehype-slug` and `@shikijs/rehype` (theme `github-dark-dimmed`, at build time) |
| Search | MiniSearch in the browser, with a static index at `/search-index.json` |
| Output | Static export in `out/`. There is no backend. |

The design (the editorial shell, the tokens, the fonts) comes from the owner's reference site, [github.com/kawsar-95/All-Necessary-Topics-Related-to-AI-Engineering](https://github.com/kawsar-95/All-Necessary-Topics-Related-to-AI-Engineering).

## Commands

```bash
npm install
npm run dev      # dev server at http://localhost:3000
npm run build    # static export to out/
python3 -m http.server 8000 -d out   # preview the built site at http://localhost:8000
npm test         # node --test on tests/*.test.ts
```

`npm test` runs the `.ts` test files without a compile step. Node runs TypeScript natively from 22.18 on, so `package.json` sets `engines.node` to `>=22.18.0`.

`next start` does not work with a static export. Use the `http.server` command to preview `out/`.

`next.config.ts` sets `output: 'export'`, `trailingSlash: true` and `images.unoptimized`. The MDX plugins are given by name (strings), because Turbopack passes their options to Rust and they must be serializable.

## Animated visuals

`<Visual name="..." />` in an MDX page shows a step-by-step animated lesson (a stage, live number chips, a caption for each step, Back/Next/Play). Put it after `<PageMeta />` and before the first `##` heading, never inside `<Voices>`.

| Part | File |
|---|---|
| Text (English and Bangla) of each visual: title, promise, steps, recap | `lib/visuals/defs.ts` |
| Data and rules of a visual, as plain code that `npm test` can run | `lib/visuals/<topic>.ts` (the first is `ring.ts`) |
| The shell: chips, caption, stepper, autoplay (off with reduced motion) | `components/visuals/StepVisual.tsx` |
| The picture of a topic | `components/visuals/<Topic>Stage.tsx` |
| The binding of a name to its picture | `components/visuals/Visual.tsx` |

To add a visual: write `lib/visuals/def-<id>.ts` and add it to `lib/visuals/defs.ts`, write `lib/visuals/<id>-chips.ts` (pure, `chips(step, live)`), write its stage (it calls `onLive(value)` from the control's handler so the chips follow it), register both in `Visual.tsx` as one `picture(async () => …)` entry (each visual loads lazily in its own chunk, so a page downloads only its own diagram), and add the tag to the page. `tests/visuals.test.ts` checks the English and Bangla text, the step count, and that every tag in `content/` names a visual that exists. Draft ideas for every page are in `graphify-out/visuals/ALL.md` (local only).

## Deploy (GitHub Pages)

`.github/workflows/deploy-pages.yml` deploys every push to `main` to https://kawsar-95.github.io/ai-testing-guide/. It runs `npm ci`, `npm test`, and `npm run build` with two env vars from `actions/configure-pages`:

- `PAGES_BASE_PATH` (`/ai-testing-guide`): `next.config.ts` uses it as `basePath` and exposes it as `NEXT_PUBLIC_BASE_PATH`. Local builds leave it empty and serve from `/`.
- `NEXT_PUBLIC_SITE_URL`: canonical URLs, Open Graph URLs, sitemap, and robots.

Base-path rule: `next/link`, `router.push`, and the metadata add the base path. Plain `fetch()` and plain `<a>` do not. So `SearchPalette` prefixes `NEXT_PUBLIC_BASE_PATH` to its fetch, `mdx-components.tsx` renders MDX links that start with `/` through `next/link`, and `MdxImage` prefixes the base path to the `src` of an image with `withBasePath` (`lib/base-path.ts`). Write internal links as `/group/page/`, never with the repo name.

To preview the Pages build locally: `PAGES_BASE_PATH=/ai-testing-guide npm run build`, copy `out/` to `<dir>/ai-testing-guide/`, and run `python3 -m http.server 8000 -d <dir>`. The Python check scripts expect a root build (no base path).

## Structure

| Path | Content |
|---|---|
| `app/layout.tsx` | Fonts, the theme init script, the version init script of the Fundamentals module, the metadata, optional Google Analytics |
| `app/globals.css` | Design tokens (both themes), Tailwind, the MDX element styles (`.mdx`, `.code-block`, `.mdx-table`, `details`), the rule that hides the other `[data-version]` block |
| `app/(site)/layout.tsx` | The site shell (`SiteShell`) and the search dialog |
| `app/(site)/page.tsx` | The home page (`components/pages/HomePage.tsx`): the hero (grid background, 2 buttons, `StatsRow`), "Why this guide" (`WHY_ITEMS`: a ruled grid of text, no icons), and the course structure as two ruled lists: the tutorial groups (`TUTORIAL_CARDS`) and the modules (`MODULE_CARDS`; `COURSE_CARDS` is both) |
| `app/(site)/contents/page.tsx` | The contents page (`components/pages/ContentsPage.tsx`): the stats, then one closed `<details>` row for each tutorial group and each module: the title, the count, the progress percent (a module with progress), and the tagline. An open row links to its home and lists its pages in columns |
| `app/(site)/linux/page.tsx`, `app/(site)/linux/[stage]/page.tsx` | The Linux module: the home (`components/pages/LinuxHome.tsx`: a ruled block for each stage with its commands as plain links, a START HERE marker on stage 1, and `ContinueButton`) and the 12 stage pages. Each stage page renders `SheetStage`: one card for each topic of its sheet in `lib/linux/sheets/`. Static params come from `lib/linux/stages.ts`. |
| `app/(site)/fundamentals/page.tsx`, `app/(site)/fundamentals/[chapter]/page.tsx` | The Fundamentals module: the home (`components/pages/FundamentalsHome.tsx`) and one chapter. `[chapter]` loads `content/fundamentals/<chapter>.mdx` and shows the version switch if the chapter has versions. Static params come from `lib/fundamentals/chapters.ts`. |
| `app/(site)/[group]/[page]/page.tsx` | Loads `content/<group>/<page>.mdx`. Static params come from `lib/nav.ts`. It renders the meta line for `<PageMeta />`, the Sources list from `page.sources`, the reading progress bar, and the back-to-top button. |
| `app/search-index.json/route.ts` | The static search index: one doc per page intro and one per `##` section |
| `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx` | Sitemap, robots, 404 page |
| `app/manifest.ts`, `app/sw.js/route.ts` | The PWA: `/manifest.webmanifest` and the service worker `/sw.js`, both from `lib/pwa.ts` |
| `app/icon.svg`, `app/apple-icon.png`, `public/icons/` | The favicon, the iOS home-screen icon, and the manifest icons (192 px, 512 px, maskable 512 px) |
| `components/layout/` | `SiteShell`, `SiteHeader`, `HeaderNav` (the top nav), `MobileNav` (the drawer), `ContentsButton`, `NavList` and `SidebarList` (the lists of the drawer), `SiteFooter`, `ThemeToggle`, `SidebarToggle` (the button that closes and opens a sidebar of a content page) with its hook `useSidebar`, `RegisterServiceWorker`, `BrandMark` (the site mark: a loop arrow around a check mark, the same drawing as `app/icon.svg`) |
| `components/navigation/` | `SectionNav` ("On this page"), `SearchPalette` (Ctrl/Cmd+K) |
| `components/content/` | `SectionFocus` (one `##` section at a time: see "Navigation"), `PageHeader` (the `PART 05 · CONFIGURE` eyebrow), `MetaLine` (the meta row: reading time, sections, sources, updated; the page tools sit at its right end), `EditLink` (the "Suggest an edit" link, on the heading row of Sources), `Sources`, `ReadingProgress`, `BackToTop`, `PrevNext`, `CopyButton` |
| `components/mdx/` | `Callout`, `CardGrid`, `InfoCard`, `Cite`, `CodeBlock` (the `pre` wrapper), `MdxImage` (an image with the base path), `MdxTable` (the `table` wrapper: it adds `role` and the `data-label` of each cell) |
| `app/(site)/architecture/page.tsx`, `app/(site)/architecture/[topic]/page.tsx` | The Architecture module: the home and one topic or the practice page. Both files are thin: they render `FlatModuleHome` and `FlatTopicPage` with `ARCHITECTURE`. `[topic]` loads `content/architecture/<topic>.mdx`. Static params come from `lib/architecture/topics.ts`. |
| `app/(site)/k6/page.tsx`, `app/(site)/k6/[topic]/page.tsx` | The k6 module: the home (grouped by part) and one topic. Both files are thin, like the Architecture ones, with `K6`. `[topic]` loads `content/k6/<topic>.mdx`. Static params come from `lib/k6/topics.ts`. |
| `lib/k6/topics.ts`, `lib/k6/ui.ts`, `lib/bn/k6.ts` | The one ordered list of the 20 k6 topics in 5 parts, and the English and Bangla strings. See "k6 Module". |
| `app/(site)/ai-engineering/page.tsx`, `app/(site)/ai-engineering/[topic]/page.tsx` | The AI Engineering module: the home (grouped by part) and one topic. Both files are thin, with `AI_ENGINEERING`. `[topic]` loads `content/ai-engineering/<topic>.mdx`. Static params come from `lib/ai-engineering/topics.ts`. |
| `lib/ai-engineering/topics.ts`, `lib/ai-engineering/ui.ts`, `lib/bn/ai-engineering.ts` | The one ordered list of the 28 AI Engineering topics in 2 parts, and the English and Bangla strings. See "AI Engineering Module". |
| `app/(site)/harness/page.tsx`, `app/(site)/harness/[topic]/page.tsx` | The AI Harnesses module: the home and one topic. Both files are thin, with `HARNESS`. `[topic]` loads `content/harness/<slug>.mdx`. Static params come from `lib/harness/topics.ts`. |
| `lib/harness/topics.ts`, `lib/harness/ui.ts`, `lib/bn/harness.ts` | The one ordered list of the 6 AI Harnesses topics, and the English and Bangla strings. See "AI Harnesses Module". |
| `app/(site)/ai-skills/page.tsx`, `app/(site)/ai-skills/[topic]/page.tsx` | The AI Skills module: the home (grouped by tier) and one skill. Both files are thin, like the Architecture ones, with `AI_SKILLS`. `[topic]` loads `content/ai-skills/<slug>.mdx`. Static params come from `lib/ai-skills/topics.ts`. |
| `app/(site)/ai-concepts/page.tsx`, `app/(site)/ai-concepts/[topic]/page.tsx` | The AI Concepts module: the home and one topic. Thin, like k6, with `AI_CONCEPTS`. `[topic]` loads `content/ai-concepts/<topic>.mdx`. |
| `lib/ai-concepts/topics.ts`, `lib/ai-concepts/ui.ts`, `lib/bn/ai-concepts.ts` | The one ordered list of the 9 AI Concepts topics, and the English and Bangla strings. See "AI Concepts Module". |
| `lib/ai-skills/topics.ts`, `lib/ai-skills/ui.ts`, `lib/bn/ai-skills.ts` | The one ordered list of the 20 AI skills in 4 tiers, and the English and Bangla strings. See "AI Skills Module". |
| `app/(site)/agent-memory/page.tsx`, `app/(site)/agent-memory/[topic]/page.tsx` | The Agent Memory module: the home and one topic. Both files are thin, like the k6 ones, with `AGENT_MEMORY`. `[topic]` loads `content/agent-memory/<topic>.mdx`. |
| `lib/agent-memory/topics.ts`, `lib/agent-memory/ui.ts`, `lib/bn/agent-memory.ts` | The one ordered list of the 7 Agent Memory topics, and the English and Bangla strings. See "Agent Memory Module". |
| `app/(site)/ai-agents/page.tsx`, `app/(site)/ai-agents/[topic]/page.tsx` | The How AI Agents Work module: the home and one topic. Thin, like k6, with `AI_AGENTS`. `[topic]` loads `content/ai-agents/<topic>.mdx`. |
| `lib/ai-agents/topics.ts`, `lib/ai-agents/ui.ts`, `lib/bn/ai-agents.ts` | The one ordered list of the 10 AI Agents topics, and the English and Bangla strings. See "How AI Agents Work Module". |
| `app/(site)/ai-ml-testing/page.tsx`, `app/(site)/ai-ml-testing/[topic]/page.tsx` | The AI/ML Testing module: the home and one topic. Thin, like k6, with `AI_ML_TESTING`. `[topic]` loads `content/ai-ml-testing/<topic>.mdx`. |
| `lib/ai-ml-testing/topics.ts`, `lib/ai-ml-testing/ui.ts`, `lib/bn/ai-ml-testing.ts` | The one ordered list of the 47 AI/ML Testing topics, and the English and Bangla strings. See "AI/ML Testing Module". |
| `app/(site)/devops/page.tsx`, `app/(site)/devops/[topic]/page.tsx` | The DevOps & Cloud module: the home and one topic. Thin, like k6, with `DEVOPS`. `[topic]` loads `content/devops/<topic>.mdx`. |
| `lib/devops/topics.ts`, `lib/devops/ui.ts`, `lib/bn/devops.ts` | The one ordered list of the 24 DevOps & Cloud topics (in 7 parts), and the English and Bangla strings. See "DevOps & Cloud Module". |
| `app/(site)/security/page.tsx`, `app/(site)/security/[topic]/page.tsx` | The Security Testing module: the home and one topic. Thin, like k6, with `SECURITY`. `[topic]` loads `content/security/<topic>.mdx`. |
| `lib/security/topics.ts`, `lib/security/ui.ts`, `lib/bn/security.ts` | The one ordered list of the 8 Security Testing topics, and the English and Bangla strings. See "Security Testing Module". |
| `app/(site)/sdet/page.tsx`, `app/(site)/sdet/[topic]/page.tsx` | The SDET Roadmap module: the home and one topic. Thin, like k6, with `SDET`. `[topic]` loads `content/sdet/<topic>.mdx`. |
| `lib/sdet/topics.ts`, `lib/sdet/ui.ts`, `lib/bn/sdet.ts` | The one ordered list of the 20 SDET Roadmap steps (9 topics and 11 links, in 7 parts), and the English and Bangla strings. See "SDET Roadmap Module". |
| `public/images/k6/` | The owner's 5 screenshots (WebP): the first run, the VUs and duration output, and 3 Grafana steps |
| `components/architecture/` | `PracticeQuestion` (the only Architecture-specific component) |
| `lib/architecture/topics.ts`, `lib/architecture/ui.ts` | The one ordered list of the 19 Architecture topics and the practice page, the progress ids, and the English strings. See "Architecture Module". |
| `public/images/architecture/` | The owner's 19 diagrams (WebP), one for each topic |
| `app/(site)/course/page.tsx`, `app/(site)/course/[topic]/page.tsx` | The System Design Course module: the home (grouped by part) and one topic. Both files are thin, like the Architecture ones, with `COURSE`. `[topic]` loads `content/course/<topic>.mdx`. Static params come from `lib/course/topics.ts`. |
| `lib/course/topics.ts`, `lib/course/ui.ts` | The one ordered list of the 55 Course entries (40 topics and 15 links to Architecture and System Design pages), its parts, and the English strings. See "System Design Course". |
| `app/(site)/system-design/page.tsx`, `app/(site)/system-design/[topic]/page.tsx` | The System Design module: the home and one case study. Both files are thin, like the Architecture ones, with `SYSTEM_DESIGN`. `[topic]` loads `content/system-design/<topic>.mdx`. Static params come from `lib/system-design/cases.ts`. |
| `components/linux/` | `useLinuxProgress.ts` (the progress store), `LinuxProgressSummary`, `StageProgress`, `LinuxSidebarList`, `StageSheet` (the cards of a sheet), `DoneToggle` (the tick of a card), `SheetSources` (the compact list of sources), `TargetMark` (marks the card that the address points to), `ContinueButton` (the button of `/linux/` to the next topic that is not done) |
| `components/fundamentals/` | `useFundamentalsProgress.ts`, `FundamentalsProgressSummary`, `ChapterProgress`, `TopicChecklist`, `FundamentalsSidebarList`, `Version` (one version block), `VersionSwitch`, and `diagrams/` (the inline SVG diagrams of the ISTQB version, each in a `Figure` with a visible description) |
| `lib/linux/stages.ts` | The one ordered list of the 12 stages and their 103 topics, and `nextTopic` (the first topic that is not done). See "Linux Module". |
| `lib/linux/sheet.ts` | The types of a sheet (`StageSheet`, `SheetCard`, `SheetRow`), the limits that `tests/linux-sheets.test.ts` enforces, the lists of placeholders and literals, and the pure helpers of the pages: `splitCmd`, `commandName`, `commandIndex`, `commandNames`, `numberSources`, `sheetSource` (the text for search), and `sheetMinutes`. See "Linux Module". |
| `lib/linux/sheets/<stage>.ts` | The sheet of one stage: its cards, rows, and sources. `index.ts` is the registry (`getSheet`). |
| `lib/linux/ui.ts` | The English strings of the Linux module |
| `lib/modules/flat.ts` | `defineFlatModule` and the flat module types (`FlatEntry`, `FlatItem`, `FlatModule`). See "Flat modules". |
| `lib/modules/registry.ts` | `FLAT_MODULES`, `PROGRESS_MODULES`, and `FlatModuleId`. Pwa, sitemap, stats, search, contents, and dashboard read the flat modules from here. |
| `components/modules/` | `FlatModuleHome`, `FlatTopicPage`, `FlatSidebarList`, `ProgressSummary`, `MarkDoneButton`, `DoneMark`, and `useModuleProgress.ts` (`progressHook`, `doneHook`, `flatModule(id)`). They take a module, or a `moduleId` in client components. |
| `lib/system-design/cases.ts` | The one ordered list of the 15 System Design case studies. See "System Design Module". |
| `lib/reels/`, `components/reels/`, `lib/bn/reels.ts`, `scripts/check-reels.ts` | The reels of the topic pages of 9 modules (Architecture, System Design, AI Engineering, AI Harnesses, AI Skills, AI Concepts, Agent Memory, How AI Agents Work, AI/ML Testing), of the Linux stages, of the Fundamentals chapters, of 18 Course topics, and of the 24 DevOps & Cloud topics (a shelf of KodeKloud Shorts): the data (one file for each module) and the registry (`REELS`, `reelsFor`), the poster grid, the Bangla strings, and the live check. See "Reels". |
| `lib/system-design/ui.ts` | The English strings of the System Design module |
| `lib/fundamentals/chapters.ts` | The one ordered list of the 11 chapters and their 117 topics. See "Fundamentals Module". |
| `lib/fundamentals/version.ts` | The version switch values, `resolveVersion`, and the init script |
| `lib/fundamentals/structure.ts` | `topicVersionCounts` and `headingsInsideVersions`: the structure checks of a chapter file |
| `lib/fundamentals/ui.ts` | The English strings of the Fundamentals module |
| `lib/base-path.ts` | `withBasePath` for an image `src` (`MdxImage`) |
| `lib/nav.ts` | The single source of the page order. See below. |
| `lib/outline.ts`, `lib/headings.ts` | The `##`/`###` outline of an MDX file, with the same ids as `rehype-slug` |
| `lib/search.ts` | Builds the search docs, the index, and runs a search |
| `lib/voice.ts` | The voice types, the labels, `VOICE_STORAGE_KEY`, `resolveVoiceDefault`, `PAGE_VOICE_STORAGE_KEY`, and `VOICE_INIT_SCRIPT`. See "Voices". |
| `lib/motion.ts` | The motion tokens: the three curves, the four durations, the stagger step, and `MOTION_INIT_SCRIPT`. See "The motion system". |
| `components/motion/` | `reveal.ts` (the attributes of an element that settles), `MotionObserver.tsx` (the one IntersectionObserver of the site), and `PageTransition.tsx` (the page transition). See "The motion system". |
| `lib/voice-source.ts` | The authoring check for `<Voices>` blocks. `npm test` uses it. |
| `lib/theme.ts` | The theme init script, `resolveTheme`, `nextTheme` |
| `lib/sidebar.ts` | `SidebarSide`, `resolveSidebar`, `nextSidebar`, the storage key (`sidebar-left`, `sidebar-right`) and attribute (`data-sidebar-left`, `data-sidebar-right`) of each sidebar, and `SIDEBAR_INIT_SCRIPT`. See "Navigation". |
| `lib/base-path.ts` | `withBasePath(path, base)`: adds the base path to a path that starts with `/`. See "Deploy". |
| `lib/site.ts` | `SITE_URL`, `GA_ID`, `BASE_PATH`, `SITE_NAME`, `SITE_SHORT_NAME`, `SITE_DESCRIPTION`, `OWNER` |
| `lib/sitemap.ts` | `sitemapPaths()`: the paths of `app/sitemap.ts` (home, tutorial pages, Linux, Fundamentals, System Design, Architecture, Course, k6, AI Engineering, Agent Memory, AI Agents). It has relative `.ts` imports, so `node --test` can load it. |
| `lib/pwa.ts` | The web manifest, the precache list (the app shell only: the home page, contents, dashboard, interview, the 404 page; every other page is cached when first opened), and the source of the service worker |
| `lib/pwa-install.ts` | `INSTALL_CAPTURE_SCRIPT`: a head script that keeps an early `beforeinstallprompt` event on `window.__installPrompt` for `InstallButton` |
| `lib/page.ts` | The `page` export type (`updated`, `sources`), `formatUpdated`, `editUrl` (the "Suggest an edit" link) |
| `lib/home.ts` | The home group labels, the three first pages (`START_STEPS`: the hero button opens the first), `WHY_ITEMS`, `COURSE_CARDS`, `TUTORIAL_CARDS`, and `MODULE_CARDS` |
| `lib/contents.ts` | `CONTENTS_HOME`, `CONTENTS_ROUTES`, and `CONTENTS_UI` (the strings of the contents page and the stats row) |
| `lib/stats.ts` | `MODULES` (the 10 modules with their pages) and `siteStats()` (the numbers of the stats row) |
| `lib/header-nav.ts` | `HEADER_NAV` (4 links) and `activeNavId`. See "Navigation". |
| `lib/interview.ts` | `INTERVIEW_HOME`, `INTERVIEW_ROUTES`, and `INTERVIEW_UI` (the strings and the 3 cards of the interview page) |
| `lib/contrast.ts` | `contrastRatio` and `parseTokens`. `tests/contrast.test.ts` uses them. |
| `lib/reading-time.ts`, `lib/reading-state.ts`, `lib/dashboard.ts`, `lib/dashboard-data.ts` | Reading time, `CONTENT_PAGES` and the storage keys, and the Dashboard. See "Reading state and Dashboard". |
| `components/content/ChapterLayout.tsx`, `ChapterList.tsx`, `ChapterTools.tsx` | The 3-column layout of a content page, its left list, and its pill and toggles |
| `components/reading/useReadingState.ts` | `usePageRead`, `useBookmarks`, `useLastPage` |
| `app/(site)/dashboard/page.tsx` | The Dashboard (`components/pages/DashboardPage.tsx`). It ends with the author block (`AUTHOR` in `lib/site.ts`, photo in `public/images/author/`). |
| `app/(site)/interview/page.tsx` | The interview page (`components/pages/InterviewPage.tsx`): links to Fundamentals chapter 11, the Architecture practice page, and the Course page `interview-intro`. It has no MDX file and no cites. |
| `lib/reading.ts` | `articleProgress` and `showBackToTop` for the reading aids |
| `lib/ui.ts` | The English strings of the shell |
| `lib/scroll-lock.ts` | One page-scroll lock, shared by the drawer and the search dialog |
| `mdx-components.tsx` | Registers the MDX components |
| `public/images/<group>/` | The images of the content pages, for example `public/images/fundamentals/`. A page refers to one as `/images/<group>/<file>`. |
| `content/<group>/<page>.mdx` | The 43 tutorial pages |
| `content/system-design/<slug>.mdx` | The 15 System Design case pages |
| `content/fundamentals/<chapter>.mdx` | The 11 Fundamentals chapter pages |
| `content/course/<slug>.mdx` | The 40 Course topic pages |
| `content/k6/<slug>.mdx` | The 20 k6 topic pages |
| `content/ai-engineering/<slug>.mdx` | The 28 AI Engineering topic pages |
| `content/harness/<slug>.mdx` | The 6 AI Harnesses topic pages |
| `content/ai-skills/<slug>.mdx` | The 20 AI Skills pages |
| `content/ai-concepts/<slug>.mdx` | The 9 AI Concepts topic pages |
| `content/agent-memory/<slug>.mdx` | The 7 Agent Memory topic pages |
| `content/ai-agents/<slug>.mdx` | The 10 How AI Agents Work topic pages |
| `content/ai-ml-testing/<slug>.mdx` | The 47 AI/ML Testing topic pages, generated by `scripts/ai_ml_testing_pages_gen.py` |
| `content/devops/<slug>.mdx` | The 24 DevOps & Cloud topic pages. Each has a lede, one section with 3 voices, and the sources of its facts. |
| `content/security/<slug>.mdx` | The 8 Security Testing topic pages. Each has the 6 sections of the fixed shape, 3 voices, and the sources of its facts. |
| `content/sdet/<slug>.mdx` | The 9 SDET Roadmap topic pages. Each has a lede, 6 sections with 3 voices, a Key words table, and the sources of its facts. |
| `public/images/fundamentals/` | The images of the owner's notes |
| `tests/` | `node --test` tests for `home`, `nav`, `outline`, `page`, `pwa`, `sitemap`, `reading`, `search`, `theme`, `ui`, `progress`, `base-path`, `linux-data`, `linux-sheets`, `linux-sheets-warn`, `verify-linux-sheets`, `linux-progress`, `fundamentals-data`, `fundamentals-version`, `fundamentals-structure`, `fundamentals-diagrams`, `system-design`, `architecture`, `voice`, `voice-source`, `pwa-install`, `contrast`, `design-tokens`, `contents`, `header-nav`, `interview`, `fonts`, `reading-time`, `reading-state`, `chapter-layout`, `dashboard`, `flat-module`, `course`, `k6`, `ai-engineering`, `harness`, `ai-skills`, `ai-concepts`, `agent-memory`, `ai-agents`, `ai-ml-testing`, `motion` |
| `docs/ARCHITECTURE.md` | How the site is built, for developers. Update it when a route, a module, or a shared mechanism changes. |
| `docs/ANIMATION.md` | The motion system: the tokens, the rules, the checklist of every module, and the acceptance criteria of each one. See "The motion system". |
| `docs/assets/` | The screenshots of `README.md` (1280×800, and 390×844 for the phone ones). Take them again when the look changes. Use a root build and seed demo progress in `localStorage`. |
| `docs/superpowers/research/` | The research notes and fact-check reports of each page. See "Content Workflow". |
| `scripts/` | Python check scripts. See below. |
| `scripts/linux-route-map.json` | The 13 Linux routes: `/linux/` and the 12 stages. Same identity map as `route-map.json`. |
| `scripts/system-design-route-map.json` | The 16 System Design routes: `/system-design/` and the 15 cases. Same identity map. |
| `scripts/architecture-route-map.json` | The 21 Architecture routes: `/architecture/`, the 19 topics, and the practice page. Same identity map. |
| `scripts/course-route-map.json` | The 41 Course routes: `/course/` and the 40 topic pages. Same identity map. |
| `scripts/k6-route-map.json` | The 21 k6 routes: `/k6/` and the 20 topic pages. Same identity map. |
| `scripts/ai-engineering-route-map.json` | The 29 AI Engineering routes: `/ai-engineering/` and the 28 topic pages. Same identity map. |
| `scripts/harness-route-map.json` | The 7 AI Harnesses routes: `/harness/` and the 6 topic pages. Same identity map. |
| `scripts/ai-concepts-route-map.json` | The 10 AI Concepts routes: `/ai-concepts/` and the 9 topics. Same identity map. |
| `scripts/ai-skills-route-map.json` | The 21 AI Skills routes: `/ai-skills/` and the 20 skill pages. Same identity map. |
| `scripts/agent-memory-route-map.json` | The 8 Agent Memory routes: `/agent-memory/` and the 7 topic pages. Same identity map. |
| `scripts/ai-agents-route-map.json` | The 11 AI Agents routes: `/ai-agents/` and the 10 topic pages. Same identity map. |
| `scripts/ai-ml-testing-route-map.json` | The 48 AI/ML Testing routes: `/ai-ml-testing/` and the 47 topic pages. Same identity map. |
| `scripts/devops-route-map.json` | The 25 DevOps & Cloud routes: `/devops/` and the 24 topic pages. Same identity map. |
| `scripts/security-route-map.json` | The 9 Security Testing routes: `/security/` and the 8 topic pages. Same identity map. |
| `scripts/sdet-route-map.json` | The 10 SDET Roadmap routes: `/sdet/` and the 9 topic pages. Same identity map. |
| `scripts/linux_fetch.py`, `scripts/linux_overlap.py` | Research tools for the Linux module. See "Linux Module". |
| `scripts/verify_linux_sheets.mjs` | Checks the commands and flags of the Linux sheets against the pages they cite. See "Linux Module". |
| `scripts/contents-route-map.json` | The 1 contents route: `/contents/`. Same identity map. |
| `scripts/dashboard-route-map.json` | The 1 dashboard route: `/dashboard/`. Same identity map. |
| `scripts/interview-route-map.json` | The 1 interview route: `/interview/`. Same identity map. |
| `scripts/fundamentals-route-map.json` | The 12 Fundamentals routes: `/fundamentals/` and the 11 chapters. Same identity map as `route-map.json`. |

`lib/nav.ts` is the one ordered list of groups and pages (slug, title, description, tagline). It drives the drawer, the part numbers (`PART 01`…`PART 34`, continuous across the groups), prev/next, the home contents, the search index, the sitemap, and the static params.

The site has 340 routes:

| Routes | Count |
|---|---|
| `/` | 1 |
| `/contents/` | 1 |
| `/dashboard/` | 1 |
| `/interview/` | 1 |
| `/<group>/<page>/` for the 43 tutorial pages | 43 |
| `/linux/` and the 12 Linux stages | 13 |
| `/system-design/` and the 15 case studies | 16 |
| `/fundamentals/` and the 11 Fundamentals chapters | 12 |
| `/architecture/`, the 19 topics, and the practice page | 21 |
| `/course/` and the 40 Course topics | 41 |
| `/k6/` and the 20 k6 topics | 21 |
| `/ai-engineering/` and the 28 AI Engineering topics | 29 |
| `/harness/` and the 6 AI Harnesses topics | 7 |
| `/ai-skills/` and the 20 AI skills | 21 |
| `/ai-concepts/` and the 9 AI Concepts topics | 10 |
| `/agent-memory/` and the 7 Agent Memory topics | 8 |
| `/ai-agents/` and the 10 AI Agents topics | 11 |
| `/ai-ml-testing/` and the 47 AI/ML Testing topics | 48 |
| `/devops/` and the 24 DevOps & Cloud topics | 25 |
| `/security/` and the 8 Security Testing topics | 9 |
| `/sdet/` and the 9 SDET Roadmap topics | 10 |

| Group | Folder | Pages |
|---|---|---|
| Getting Started | `content/getting-started/` | `setup`, `models`, `permission-modes` |
| Foundations | `content/foundations/` | `how-claude-code-works`, `prompting`, `test-design`, `principles` |
| Configure | `content/configure/` | `claude-md`, `settings` |
| Extend | `content/extend/` | `skills`, `subagents`, `hooks`, `mcp`, `plugins` |
| Automate | `content/automate/` | `headless`, `github-actions`, `playwright` |
| Case Study | `content/case-study/` | `overview`, `bug-hunt`, `pr-review`, `test-and-retest`, `automation`, `lessons`, `codebase-tour` |
| Agentic QA | `content/agentic-qa/` | `claude-for-qa`, `qa-workspace`, `project-setup`, `requirements`, `blast-radius`, `test-charters`, `test-execution`, `multi-agent-qa`, `playwright-with-claude`, `playwright-framework` |

## The motion system

One vocabulary for the whole site: three curves, four durations, and entrances that fade in while they rise a few pixels. The vocabulary comes from the owner's reference site (designed-to-scale.vercel.app). `docs/ANIMATION.md` is the contract: the tokens, the rules, the checklist of every module, and the acceptance criteria of each one.

| Part | Behavior |
|---|---|
| Tokens | `lib/motion.ts` holds the three curves (`MOTION_EASE.out`, `.spring`, `.inout`), the four durations (`MOTION_DURATION.fast` 150 ms, `.base` 220 ms, `.slow` 340 ms, `.slower` 450 ms), the stagger step, and `MOTION_INIT_SCRIPT`. `app/globals.css` holds the same values as `--motion-*` variables. `tests/motion.test.ts` keeps the two copies in step. |
| The init script | `MOTION_INIT_SCRIPT` runs in `<head>` before the first paint and sets `data-motion="on"` on `<html>`, or `"off"` when the reader asked for reduced motion. It listens for a change of that setting. It never throws: a browser without `matchMedia` gets a still page. |
| The reveal | An element with `data-reveal` starts a few pixels down and transparent, and settles when it reaches the viewport. `components/motion/reveal.ts` returns the attributes: `reveal("up")`, `reveal("up", index)` for one item of a group, and `data-stagger` on a container whose items take their turn. The variants are `up`, `fade`, `scale`, `pop`, `left`, and `right`. `fade` moves nothing at all, because a transform on a `<tr>` breaks the table layout in some browsers. The helper adds no markup, so no grid or flex layout changes. |
| The observer | `components/motion/MotionObserver.tsx` is the one observer of the site. It holds a single `IntersectionObserver` and writes `data-revealed` straight to the DOM, so a scroll costs no React reconciliation. A revealed element is unobserved and never seen again. |
| No blank paint | The observer settles the elements that are already on screen **before** the CSS is allowed to hide the ones that are still waiting. The CSS needs both `data-motion="on"` and `data-reveal-ready` (set after that first settle) before it hides anything, so the first paint and the largest contentful paint are never blank. |
| Hidden content | The observer also settles what a panel hides and shows again: one section at a time (`data-sec-hidden`), the voice switcher (`data-voice`), and a `<details>` box (`open`). A reader who jumps to the end of a page settles the content they passed over. |
| The page transition | `components/motion/PageTransition.tsx` is the page transition: the new page arrives 10 px up and the old one fades out. It is a CSS animation on the content column, so it never disturbs the fixed header, the drawer, or the reading progress bar. The first page of a visit does not animate. |
| The micro-interactions | The top nav underline grows from the left, the active row of a sidebar settles its colour, a row lifts on hover, a card lifts and raises its shadow, the drawer arrives and its links take their turn, the search dialog arrives with a spring, a button presses, and a `<details>` box fades its body in. |
| The progress bar | The fill of a bar is an SVG rect that scales from the left, so it grows without a layout and follows its value when the reader marks a page as read. |
| The `##` heading | `mdx-components.tsx` registers the `##` heading, so all 329 content pages settle their sections without a change to a single MDX file. The heading keeps its element and its props, so its anchor and the outline are unchanged. |
| Reduced motion | Every rule sits inside `@media (prefers-reduced-motion: no-preference)`. A reader who asked for less motion gets the same page, still and complete: nothing fades, nothing moves, and nothing is hidden. |
| The rule | Only `transform` and `opacity` move. No width, height, margin, or padding is ever animated, so an animation never shifts the layout. `tests/motion.test.ts` checks this, the tokens, the reduced-motion rule, and the checklist of the modules. |

## Navigation

| Part | Behavior |
|---|---|
| Header | Sticky, 64 px. The brand mark in a teal tile, then the top nav (from the `nav` breakpoint), then search, voice, install, theme, and the menu button (below `nav`). |
| Top nav | `HEADER_NAV`: 4 plain links: Home, Contents, Dashboard, and Interview. The current item has a teal underline (`activeNavId`). A tutorial or module page has no current item. A module is reached from the home page and `/contents/`. Below the `nav` breakpoint, the drawer shows the same 4 links above its list (`MobileNav`). |
| Left list | `ChapterLayout` (`components/content/ChapterLayout.tsx`): the 3 columns of the 329 content pages. From the `chapter` breakpoint (51.25rem, 820 px), the left list (`ChapterList`, 240 px, sticky, its own scroll) shows `NavList`: the name of the current module (a link to its home), an "All modules" link to /contents/ (the left list only), and one line for each page of the module: its number, its title, and its progress mark. It does not list the other modules: the home page and /contents/ do. From `toc` (80rem, 1280 px), "On this page" (`SectionNav`, 280 px) shows. The page passes its route to `ChapterLayout`, so the static HTML has the right list. The layout is at most 1400 px wide; the text column at most 720 px. |
| Closing the sidebars | Each side column of `ChapterLayout` has a toggle button (`SidebarToggle`): a bare icon of a window with the divider on the sidebar's side and a chevron, 36 px (44 px on a touch screen). The left button is the first item of the left column. The right button is in the heading row of "On this page" (`SectionNav`). A closed column shrinks to a 2.75 rem rail that holds only its button, so the same button opens it again, and the button keeps its place and its focus. The text column keeps its 720 px width. The state is on `<html>` (`data-sidebar-left` and `data-sidebar-right`, value `closed`; an open sidebar has no attribute) and in `localStorage` (`sidebar-left`, `sidebar-right`). `SIDEBAR_INIT_SCRIPT` (`lib/sidebar.ts`) sets the attributes in `<head>` before the first paint, so a saved choice shows with no flash and no shift. `app/globals.css` turns the attributes into `--sb-left` and `--sb-right` (the grid columns), hides the body (`data-sidebar-body`), and picks the chevron. `useSidebar` (`useSyncExternalStore` on the attribute, and the `storage` event for other tabs) only drives the label of the button. `ChapterList` scrolls the current page into view again when the left list opens, because a hidden list forgets its scroll position. A page with no outline has no right toggle. The names ("Hide the page list" and three more) are in `lib/ui.ts` and `lib/bn/shell.ts`. |
| Drawer | `MobileNav`, on every width. The menu button opens it below `nav`. Below `chapter`, `ContentsButton` above the title of a content page opens it with the `OPEN_NAV_EVENT` window event. It shows `NavList`: the pages of the current module. The list mounts when the drawer first opens, so a closed drawer adds no links, and a 404 page that the server renders at a module path does not mismatch on hydration (the list depends on the path). On close, the focus goes back to the button that opened it. |
| One section at a time | `SectionFocus` (in `ChapterLayout`) groups the flat children of `article[data-content]` by `##` heading and hides all sections but one (`data-sec-hidden`, CSS in `app/globals.css`, screen only). The text before the first `##` stays visible. A one-line step bar (the label, the segments, and "Show all sections") sits above the section, and Previous and Next buttons below it. While it is on, `SectionFocus` sets `data-focus-on` on the article, and the CSS drops the rule above the one visible `##` heading. "Show all sections" turns it off (`localStorage` key `section-focus`). A hash or an in-page link into a hidden section shows it. Pages with fewer than 3 sections, and pages with no JavaScript, show everything. The strings are in `lib/ui.ts` and `lib/bn/shell.ts`. |
| `/contents/` | All groups and modules as one ruled index of closed rows, with the progress percent of each module that has progress. |

## Reading state and Dashboard

| Part | Detail |
|---|---|
| `MetaLine`, `ChapterTools` | The one meta row of each content page (in the `PageMeta` slot): `N min read · N sections · N sources · updated Mon YYYY` on the left (`MetaLine`), and the toggles Bookmark and Mark as read (`aria-pressed`, no emoji) on the right (`ChapterTools`, a child of `MetaLine`). `ChapterTools` saves the page to `last-page` on mount. `MetaLine` is the only `[data-page-meta]` element, which `check_sources.py` reads. |
| Reading time | `lib/reading-time.ts`: the words of the Technical text (no code, export statements, tags, or link URLs) / 200, plus the non-blank lines of its code blocks / 20 (the tutorial's own estimate of how fast a reader works through code), rounded up, 1 at least. A Fundamentals chapter gets one value per version (`getReadingMinutesByVersion`), and the version CSS shows the one of the switch. Computed at build time. |
| Storage | `page-read` and `page-bookmarks` (lists of routes, `createUseProgress`) and `last-page` (one route). Hooks: `components/reading/useReadingState.ts`. `CONTENT_PAGES` (`lib/reading-state.ts`) is the list of the 320 content pages. |
| `/dashboard/` | `components/pages/DashboardPage.tsx`: pages read (`N / 320`), bookmarks, the topic progress of Linux, Fundamentals, Architecture, Course, k6, AI Engineering, AI Skills, AI Concepts, Agent Memory, AI Agents, AI/ML Testing, Security Testing, and SDET Roadmap (13 rows, counted from the same ids and stores as the module home pages), Continue reading (`continueTarget`: an unknown `last-page` gives the first tutorial page), the bookmarks, and the pages read by module. The page is flat: ruled blocks with no frames, and a module row has a bar and `done / total` with no percent. Export downloads `progress-YYYY-MM-DD.json` with the 16 keys of `PROGRESS_KEYS`. Reset asks with `confirm`, then clears the 16 keys. |
| Strings | `lib/dashboard.ts` (`DASHBOARD_UI`, the route). The helpers are in `lib/dashboard-data.ts`, so `lib/sitemap.ts` has no import cycle. |

## Linux Module

The Linux module is the home at `/linux/` and 12 stage pages at `/linux/<stage>/`. A stage page is a command sheet (`docs/superpowers/specs/2026-11-04-linux-command-sheets-design.md`). The lessons that it replaced (`docs/superpowers/specs/2026-10-27-linux-revamp-design.md`) were removed; they are in the git history. The first design is `docs/superpowers/specs/2026-10-16-linux-module-design.md`.

`lib/linux/stages.ts` is the one ordered list of the stages and their topics. It drives the drawer, the home page, search, the sitemap, the precache, and the progress store (`localStorage` key `linux-progress`).

The progress code is shared and lives under `prep` names, left from the Interview Prep module that was removed on 2026-10-20: `lib/prep/progress.ts`, `lib/prep/store.ts`, and `components/prep/{useProgress,ProgressBar,ProgressReadout,browser-store}`. `tests/progress.test.ts` tests it. `ProgressReadout` is the flat readout (the text, the percent, and the bar; `compact` is the percent as inline text for a list row) that the Linux, Fundamentals, and flat-module summaries share. The Linux and Fundamentals modules use it. Its default `localStorage` key is still `prep-progress`. The removed module (the `/prep/` pages, `content/prep/`, the quiz and tables) is in the git history. Its spec, plan, and research notes stay in `docs/superpowers/`.

### Command sheets

Every stage has an entry in `lib/linux/sheets/index.ts`, and its page renders `SheetStage` (`app/(site)/linux/[stage]/page.tsx`): a grid of cards (`components/linux/StageSheet.tsx`), one card for each topic of `lib/linux/stages.ts`, in its order, and one row for each command. The grid has 2 columns from 1248 px wide and 1 column below that.

| Rule | Detail |
|---|---|
| Data | `lib/linux/sheets/<stage>.ts` exports a `StageSheet`: `updated` (the day of the last check), `sources` (a key and `[title, publisher, url]`), and `cards`. A card is `{ topic, src, rows }`. A row is `[command, English gloss, Bangla gloss]`, with a fourth item `"!"` for a command that can delete or overwrite data, unless it asks before each one (`rm -i`, `cp -i`, `mv -n`). Stopping a process is not deleting data, and an editor key never has it. `tests/linux-sheets-warn.test.ts` holds the exact list, for example `rm`, `cp`, `mv`, a `>`, `2>`, or `&>` redirect to a file, `tee`, `tar -c` and `tar -x`, `curl -O`, `mkfs`, `mkswap`, `fdisk` on a device, `grub-install`, `userdel -r`, `purge`, `remove`, `prune`, and `rsync --delete`. A card with `kind: "keys"` has editor keystrokes (Nano, Vim), not commands. The `topic` of a card must equal the title of the topic at the same place in `lib/linux/stages.ts`, so the ids, the anchors, and `linux-progress` do not change. |
| Limits | A card has 2 to 8 rows. A command has 48 characters or fewer. An English gloss has 9 words or fewer (`glossWords`: a separator such as `·` is not a word) and 64 characters or fewer. A Bangla gloss has 96 characters or fewer and is in Bangla script. `tests/linux-sheets.test.ts` enforces these limits. |
| Placeholders | An ALL-CAPS word in a command is the reader's own value (`FILE`, `PID`), set in the accent colour. It must be in `PLACEHOLDERS`. A real ALL-CAPS name (`ACCEPT`, `SIGKILL`, `TCP`) must be in `LITERALS`. Both lists are in `lib/linux/sheet.ts`, and the test rejects any other ALL-CAPS word. One value has one name (`PID` is always a process id). |
| Sources | Each card cites the official page for its commands and flags: `man7.org`, a Debian or Ubuntu man page, the project's own manual or site (OpenSSH, systemd, Docker, GNU, curl), a distribution's documentation (the Debian Reference, Ubuntu Server, Red Hat), or an RFC. Not a blog, and not the roadmap.sh links of the lessons. A path or a behaviour that no official page documents is left off the card. The test checks that every card cites a source, every key is defined and cited, and every url is https. |
| Check | `node scripts/verify_linux_sheets.mjs [stage ...]` looks up each command, subcommand, and flag of a row in the text of the pages that its card cites (the network is needed). It proves that a flag exists in a cited page, not that the gloss is right: read the gloss against the page. Run it when a row or a source changes, and set `updated` to the day. The author's report is `docs/superpowers/research/linux-sheets.factcheck.md`. The independent reports are `docs/superpowers/research/linux-sheets-<stage>.factcheck.md` (see "Done"). |
| Voices | A sheet has no voice switcher and no Layman text. The header `বাংলা` button switches the English and the Bangla glosses (`T`). |
| Home | `/linux/` is a map of every command: a ruled block for each stage with its commands as plain links, with no box (`commandIndex`; more than 250 outlined chips were the loudest thing on the page). A link goes to `/linux/<stage>/#<anchor>`: the card named after the command (`grep`, `nano`), else the first card that has the command. The blocks are in 1 column below 640 px, 2 from 640 px, and 3 from 1280 px. |
| Cards | `DoneToggle` is a checkbox that writes the topic id to `linux-progress`. `TargetMark` marks the card of the address with `data-target`, because `:target` does not match after a client-side navigation. The `[n]` chip of a card links to `#src-n`. A link or a chip is at least 24 px high. |
| Sources list | `SheetSources` shows one line for each source in up to 3 columns, with "Suggest an edit" on its heading row. Item n has the id `src-n`, which the `[n]` chips and `check_sources.py` use. |
| Search | `app/search-index.json/route.ts` indexes each stage by `sheetSource()`: the text of its cards with both glosses. |
| Done | A sheet is done only when its report `docs/superpowers/research/linux-sheets-<stage>.factcheck.md`, written by an agent that did not write the sheet, has checked the English gloss, the Bangla gloss, and the `!` of every row against the pages that the card cites, and ends with `Open FAILs: 0`. The lessons had the same rule: a fact-check and a voices check by agents that did not write them. When a row changes, check it again and add the round to its report. |

### Topics, progress, and research

To add or change a topic, edit `lib/linux/stages.ts` and the card in `lib/linux/sheets/<stage>.ts` together: the `topic` of a card is the title of its topic. The `anchor` comes from the title with the GitHub slug rules (`github-slugger`, as `rehype-slug` gave the lessons). Six topics have an anchor that ends in `-1`, because the stage title takes the plain slug first, so the old links keep working.

`/linux/` has `ContinueButton`. It reads `linux-progress`, calls `nextTopic` (`lib/linux/stages.ts`), and links to `/linux/<stage>/#<anchor>` for the first topic that is not done. If all topics are done, it shows a message. The server HTML shows the start state.

The lessons of the second design (`content/linux/<stage>.mdx`: three voices, "Try it" blocks, and "Go deeper") were removed when the sheets replaced them, with the code, the image, and the tests that only they used (`lib/linux-lesson.ts`, `TopicChecklist`, `FlowDiagram`, `PageVoiceSwitcher`). They are in the git history. Their research notes and checks stay in `docs/superpowers/research/linux-<stage>.md`, `.factcheck.md`, and `.voices.factcheck.md`. `scripts/linux_fetch.py` downloads the roadmap links of a topic as text, and `scripts/linux_overlap.py` finds runs of words that a page copies from that text. Never commit that text: it is third-party text.

## Flat modules

A flat module is a home page and a list of pages at `/<id>/<slug>/`. Architecture, System Design, Course, k6, AI Engineering, AI Harnesses, AI Skills, AI Concepts, Agent Memory, How AI Agents Work, AI/ML Testing, DevOps & Cloud, Security Testing, and SDET Roadmap are flat modules. `defineFlatModule` (`lib/modules/flat.ts`) builds the routes, the numbers, the neighbours, and the progress ids from one entry list. An entry has a kind: `topic` (a page with a progress id when the module has progress), `practice` (a page with its own question ids), or `link` (a link to an `href`, with no page).

To add a flat module:

1. Create a data file with `defineFlatModule` and a `<Id>Slug` type, and add one line to `FLAT_MODULES` in `lib/modules/registry.ts`. Import and re-export the module there too.
2. Create `app/(site)/<id>/page.tsx` (`FlatModuleHome`) and `app/(site)/<id>/[topic]/page.tsx` (`FlatTopicPage`). Keep both thin.
3. Create `content/<id>/<slug>.mdx` and `scripts/<id>-route-map.json`.
4. Add `...flatDocs(<MODULE>)` to `app/search-index.json/route.ts`, at its place in the order. `npm test` checks that each module has one.
5. Add the map name to the lists of `check_routes.py`, `check_outline.py`, and `check_sources.py`.

## System Design Module

The System Design module is the home at `/system-design/` and 15 case pages at `/system-design/<slug>/`. Each case explains how one well-known system works (Kafka, Google Search, YouTube, WhatsApp, Uber ETA, payments, …), in plain words for testers. It has no progress checklist.

`lib/system-design/cases.ts` defines the module (`SYSTEM_DESIGN`) with its one ordered list of the cases (slug, title, description). It drives the drawer, the home page, prev/next, search (group `system design`), the sitemap, and the precache. The `#` heading of each MDX file is the case title.

| Rule | Detail |
|---|---|
| Sources | Source 1 of each page is its article of The System Design Newsletter by Neo Kim (systemdesign.one). A page can also cite primary sources that the article links to (company engineering blogs, official docs). This replaces "No blogs" of the Content Workflow for this module only. If the article shows one possible design and not the real company system, the page says so. |
| Research notes | `docs/superpowers/research/system-design-<slug>.md` and `system-design-<slug>.factcheck.md` |
| Raw text | Never commit the article text. It is third-party text. Run `python3 scripts/linux_overlap.py content/system-design/<slug>.mdx <raw-dir>` to find word runs that a page copies from it. |
| Page shape | `## The problem in plain words`, `## The big picture` (a text diagram), 3 to 6 mechanism sections, `## Key words` (a table), `## What a tester can learn` (a "Tutorial advice" tip with no cites) |
| Done | A case is done only when its fact-check report ends with `Open FAILs: 0`. |

To add a case, add it to `lib/system-design/cases.ts` and to `SystemDesignSlug`, create `content/system-design/<slug>.mdx`, and add its route to `scripts/system-design-route-map.json`. `npm test` checks that the three agree.

## Fundamentals Module

The Fundamentals module teaches manual software testing in 11 chapters: the home at `/fundamentals/` and one page for each chapter at `/fundamentals/<chapter>/`. Chapters 1–10 have two versions of the text: the owner's notes and an ISTQB version. Chapter 11 is 50 interview questions with one text. The design is `docs/superpowers/specs/2026-10-20-fundamentals-module-design.md`. The plan is `docs/superpowers/plans/2026-10-20-fundamentals-module.md`.

`lib/fundamentals/chapters.ts` is the one ordered list of the chapters and their topics. It drives the drawer, the home page, search, the sitemap, the precache, and the progress store (`localStorage` key `fundamentals-progress`). A topic id is `<chapter-slug>-NNN` from `001`. The `anchor` comes from the title with the `rehype-slug` rules, with the chapter title slugged first (as in `lib/linux/stages.ts`).

The version switch:

| Part | Detail |
|---|---|
| MDX | Each `##` topic of chapters 1–10 has one `<Version of="notes">` block and one `<Version of="istqb">` block. `Version` renders `<div data-version="notes">` or `<div data-version="istqb">`. The interview chapter has no `<Version>` block. |
| Attribute | `<html data-fundamentals-version>` is `notes` or `istqb`. The server HTML has `istqb`. |
| Init script | `VERSION_INIT_SCRIPT` (`lib/fundamentals/version.ts`) runs in `<head>` before the first paint. A saved choice (`localStorage` key `fundamentals-version`) wins. Any other value gives `istqb`. If storage is blocked, the attribute stays `istqb`. |
| Switch | `VersionSwitch` shows two buttons with `aria-pressed` above the text of a chapter with versions. A click sets the attribute, saves the choice in `try/catch`, and fires `fundamentals-version-change`. |
| CSS | `app/globals.css` hides the `[data-version]` block that is not the one on `<html>`. Both versions are in the HTML, so search and `check_sources.py` see both. |

| Rule | Detail |
|---|---|
| Headings | No heading (`#` to `######`) inside a `<Version>` block. Use bold labels for sub-topics. `npm test` (`tests/fundamentals-structure.test.ts`) checks this and the one-block-per-version rule. |
| Cites | `<Cite>` only in `istqb` blocks and in interview answers. `page.sources` lists only ISTQB sources (syllabus and glossary). |
| Owner text | Kept. Fix only spelling and broken formatting. If it conflicts with ISTQB, add a one-sentence `<Callout type="warning">` in the `notes` block that ends with "Switch to the ISTQB version at the top of the page to see the ISTQB definition." |
| Terms that ISTQB does not define | The `istqb` block says "The ISTQB syllabus and glossary do not define this term." and gives the common meaning in `<Callout type="note" title="The tutorial's own explanation">`, with no `<Cite>`. |
| Images | Only in `notes` blocks, through `<MdxImage src="/images/fundamentals/…" alt="…" />`. The `src` must be a file in `public/` (`npm test` checks this). `MdxImage` adds the base path. |
| Diagrams | Only in `istqb` blocks: `<StlcDiagram />`, `<TestingClassificationDiagram />`, `<TestLevelsDiagram />`, `<TestPyramidDiagram />`, `<TestQuadrantsDiagram />`, `<PinStateDiagram />`, `<BugLifeCycleDiagram />`. Colors come only from the theme tokens. The description under a diagram is page text, so the fact-check checks it. A diagram that is not ISTQB content says so in its description. |
| Research notes | `docs/superpowers/research/fundamentals-<slug>.md` and `docs/superpowers/research/fundamentals-<slug>.factcheck.md`. The ISTQB sources are in `docs/superpowers/research/fundamentals-sources.md`. |
| Done | A chapter is done only when its fact-check report ends with `Open FAILs: 0`, written by an agent that did not write the chapter. |
| Privacy | No real person's name, email, home path, or login name in new text. |

To add or change a topic, edit `lib/fundamentals/chapters.ts` and the `##` heading of the MDX file together.

## System Design Course

The System Design Course is the home at `/course/` and 40 topic pages at `/course/<slug>/`. It teaches system design from the ground up, in plain words for testers. The design is `docs/superpowers/specs/2026-10-22-course-module-design.md`.

`lib/course/topics.ts` defines the module (`COURSE`) with its parts and its one ordered list of 55 entries. 40 are `topic` entries with a page. 15 are `link` entries: 11 to an Architecture page (`intro`, `load-balancing`, `caching`, `cdn`, `scalability`, `storage`, `replication`, `message-brokers`, `monoliths-microservices`, `api-gateway`, `rate-limiting`) and 4 to a System Design case (`url-shortener`, `whatsapp`, `twitter`, `uber`). The home groups the entries by part: Part 0 "Getting started", Part 1 "Networking and basics", Part 2 "Databases and consistency", Part 3 "System architecture", Part 4 "Reliability and security", and Part 5 "Case studies and interview". Progress (`localStorage` key `course-progress`) has the 55 entry slugs, links too. Search group `course`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## When you need it`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, always last). Optional: `## How it works`, `## Trade-offs`, `## In an interview`. `npm test` checks the order. Each `##` section except `## Key words` has `<Voices>` (see "Voices"). |
| Sources | The topic order follows systemdesignbangla.com. Nothing else comes from it: the text is the tutorial's own, and each fact has a `<Cite>` to an official source (RFCs, vendor docs, the Google SRE books). No blogs or AI summaries. |
| Research notes | `docs/superpowers/research/course-<slug>.md` and `course-<slug>.factcheck.md`. A page is done only when its report ends with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/course/topics.ts` and to `CourseSlug`, create `content/course/<slug>.mdx`, and add its route to `scripts/course-route-map.json`. `npm test` (`tests/course.test.ts`) checks that the three agree.

## k6 Module

The k6 module is the home at `/k6/` and 20 topic pages at `/k6/<slug>/`. It teaches performance testing and the k6 tool, in plain words for testers with no performance testing experience. The base is the owner's notes "Learn K6". The design is `docs/superpowers/specs/2026-10-27-k6-module-design.md`.

`lib/k6/topics.ts` defines the module (`K6`) with its 5 parts and its one ordered list of 20 `topic` entries. The parts are: 1 "Performance testing basics", 2 "Start with k6", 3 "Configure the load", 4 "Write real scripts", and 5 "Results and practice". The list drives the drawer, the home page, prev/next, search (group `k6`), the sitemap, the precache, and the progress store (`localStorage` key `k6-progress`). The strings are in `lib/k6/ui.ts` (`K6_UI`), and the Bangla twin is `K6_UI_BN` in `lib/bn/k6.ts`.

| Rule | Detail |
|---|---|
| Page shape | The `##` sections follow the owner's notes. `## Key words` (a table) is always last. Each `##` section except `## Key words` has `<Voices>` (see "Voices"). Code blocks have a language. A k6 output is a `text` block. `npm test` (`tests/k6.test.ts`) checks the shape. |
| Demo target | `https://quickpizza.grafana.com` or `http://localhost:3000`. |
| Images | `<MdxImage src="/images/k6/<name>.webp" alt="…" width height />`. Only the owner's own screenshots (7 files in `public/images/k6/`, 2 of them from the owner's example project). `npm test` checks that each `src` is a file in `public/`. |
| Sources | The owner's notes are not public and have no `<Cite>`. Each fact has a `<Cite>` to an official source: grafana.com/docs/k6, github.com/grafana/k6, InfluxData, Grafana, Docker, or GitHub docs, or the site of a tool in the tool table. No blogs or AI summaries. |
| Owner text | Kept, with the owner's examples and numbers. Fix only what is wrong or out of date, with a cite. `test-api.k6.io` is replaced by QuickPizza, and the page follows the current k6 version. |
| Privacy | No real login, password, token, domain, or person's name. Use `https://api.example.com` and `__ENV` values. A token in an output is `<token>`. |
| Case study | `case-study` walks through the owner's example project [k6-performance-testing](https://github.com/kawsar-95/k6-performance-testing) (commit `51e4b9e`). Facts about that project have no `<Cite>`: an agent checks them against its files, as in the Case Study group. Facts about k6 itself have a `<Cite>`. No email, password, phone number, key, or token from the project. 5 other pages and the module home link the project (`projectLink` in `K6_UI`). |
| Third-party art | No screenshot of the k6 docs and no Statista chart. A table and a text diagram replace them. |
| Research notes | `docs/superpowers/research/k6-<slug>.md`, `k6-<slug>.factcheck.md`, and `k6-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/k6/topics.ts` and to `K6Slug`, create `content/k6/<slug>.mdx`, and add its route to `scripts/k6-route-map.json`. `npm test` (`tests/k6.test.ts`) checks that the three agree.

## AI Engineering Module

The AI Engineering module is the home at `/ai-engineering/` and 28 topic pages at `/ai-engineering/<slug>/`. It explains what AI engineering involves, in plain words for testers. The topic list follows the infographic "The AI Engineering Iceberg" by Jean Lee: part 1 "Above the waterline: what newcomers see" (8 topics) and part 2 "Below the waterline: what the work involves" (20 topics). Only the topic names come from the infographic. The image is not in the repo.

`lib/ai-engineering/topics.ts` defines the module (`AI_ENGINEERING`). It drives the drawer, the home page, prev/next, search (group `ai engineering`), the sitemap, the precache, and the progress store (`localStorage` key `ai-engineering-progress`). The strings are in `lib/ai-engineering/ui.ts`, and the Bangla twin is in `lib/bn/ai-engineering.ts`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## How it works`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, always last). No other `##` heading. Each `##` section except `## Key words` has `<Voices>`, with the Bangla style of the Course. `npm test` (`tests/ai-engineering.test.ts`) checks the order. |
| Sources | Each fact has a `<Cite>` to an official source: model vendor docs (Anthropic, OpenAI, Google), framework and database docs, OWASP GenAI, NIST, OpenTelemetry, Kubernetes, the Google SRE books, EUR-Lex, or a paper on arXiv by its authors. No blogs or AI summaries. |
| Research notes | `docs/superpowers/research/ai-engineering-<slug>.md`, `ai-engineering-<slug>.factcheck.md`, and `ai-engineering-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/ai-engineering/topics.ts` and to `AiEngineeringSlug`, create `content/ai-engineering/<slug>.mdx`, and add its route to `scripts/ai-engineering-route-map.json`. `npm test` checks that the three agree.

## AI Harnesses Module

The AI Harnesses module is the home at `/harness/` and 6 topic pages at `/harness/<slug>/`. It explains the 6 terms of how an AI harness works, in plain words for testers: `agent-loop`, `tool-calling`, `context-management`, `checkpointing`, `permissions-and-sandboxing`, and `guardrails`. The base is the owner's "AI Harnesses: 6 must know terms" image. The image is not on the site. Its examples (the support agent, the order lookup, the refund) are in the text.

`lib/harness/topics.ts` defines the module (`HARNESS`) with its one ordered list of 6 `topic` entries. It drives the drawer, the home page, prev/next, search (group `harness`), the sitemap, and the precache. It has no progress store. The strings are in `lib/harness/ui.ts` (`HARNESS_UI`), and the Bangla twin is `HARNESS_UI_BN` in `lib/bn/harness.ts`.

| Rule | Detail |
|---|---|
| Page shape | 2 to 4 topic sections, then `## What a tester can check` (a "Tutorial advice" tip with no cites) and `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/harness.test.ts`) checks the last two headings. |
| Sources | Each fact has a `<Cite>` to an official source: `code.claude.com/docs` (Claude Code and the Agent SDK), `platform.claude.com/docs` (the Claude API), `openai.github.io/openai-agents-python`, or `docs.langchain.com` (LangGraph). No blogs or AI summaries. |
| Research notes | `docs/superpowers/research/harness-<slug>.md`, `harness-<slug>.factcheck.md`, and `harness-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/harness/topics.ts` and to `HarnessSlug`, create `content/harness/<slug>.mdx`, and add its route to `scripts/harness-route-map.json`. `npm test` (`tests/harness.test.ts`) checks that the three agree.

## AI Skills Module

The AI Skills module is the home at `/ai-skills/` and 20 skill pages at `/ai-skills/<slug>/`. It teaches 20 AI skills to testers, from prompting to fine-tuning, and shows how a tester uses each one. The skill list and the 4 tiers follow the infographic "20 AI Skills Your Team Must Master in 2026" by AI for Leaders. The text is the tutorial's own. The design is `docs/superpowers/specs/2026-10-28-ai-skills-module-design.md`.

`lib/ai-skills/topics.ts` defines the module (`AI_SKILLS`) with its 4 parts (the tiers: 1 "Learn first", 2 "This quarter", 3 "Role-specific", 4 "Specialist") and its one ordered list of 20 `topic` entries. Progress key `ai-skills-progress`. Search group `ai skills`. The strings are in `lib/ai-skills/ui.ts` (`AI_SKILLS_UI`) and `lib/bn/ai-skills.ts` (`AI_SKILLS_UI_BN`).

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## How it works`, `## How a tester uses it` (ends with a "Tutorial advice" tip with no cites), `## Tools to try` (a table), `## Common mistakes`, `## How to start`, `## Key words` (a table, last). Each section except `## Key words` has `<Voices>`. `npm test` (`tests/ai-skills.test.ts`) checks the order. |
| Sources | Each fact has a `<Cite>` to an official source: vendor docs, a GitHub repo, a standard (NIST, ISO, OWASP, the European Commission), or the original paper. No blogs, news, or AI summaries. No prices. The infographic gives the list only: the pages do not repeat its week estimates. |
| Research notes | `docs/superpowers/research/ai-skills-<slug>.md`, `ai-skills-<slug>.factcheck.md`, and `ai-skills-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a skill, add it to `lib/ai-skills/topics.ts` and to `AiSkillsSlug`, create `content/ai-skills/<slug>.mdx`, and add its route to `scripts/ai-skills-route-map.json`. `npm test` (`tests/ai-skills.test.ts`) checks that the three agree.

## AI Concepts Module

The AI Concepts module is the home at `/ai-concepts/` and 9 topic pages at `/ai-concepts/<slug>/`: agentic loops, MCP, subagents, AI gateways, inference economics, evals, guardrails, observability, and the agent harness. It explains each idea in plain words for testers. The topic list follows a GenAI.works infographic (October 2026). No text or art of the infographic is copied, and each of its claims was checked against an official source. Some ideas also have a page in AI Engineering, AI Harnesses, or AI Skills; this module gives the short overview of the 9 ideas together.

`lib/ai-concepts/topics.ts` defines the module (`AI_CONCEPTS`) with its one ordered list of 9 `topic` entries (no parts). Progress `localStorage` key `ai-concepts-progress`. Search group `ai concepts`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## How it works`, optional `## Trade-offs`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/ai-concepts.test.ts`) checks the order. |
| Sources | Official docs and primary sources (Anthropic, modelcontextprotocol.io, the Linux Foundation, OpenAI, OpenTelemetry, OWASP, NIST, vendor docs of named products). A vendor's own engineering post is a primary source for a claim about its own system or result. No third-party blogs or AI summaries. |
| Research notes | `docs/superpowers/research/ai-concepts-<slug>.md`, `ai-concepts-<slug>.factcheck.md`, and `ai-concepts-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/ai-concepts/topics.ts` and to `AiConceptsSlug`, create `content/ai-concepts/<slug>.mdx`, and add its route to `scripts/ai-concepts-route-map.json`. `npm test` checks that the three agree.

## Agent Memory Module

The Agent Memory module is the home at `/agent-memory/` and 7 topic pages at `/agent-memory/<slug>/`. Each page explains one of the 7 types of agent memory of the infographic "7 Types of Agent Memory" by Neo Kim and Telnyx: working, semantic, episodic, procedural, retrieval, parametric, and prospective.

`lib/agent-memory/topics.ts` defines the module (`AGENT_MEMORY`) with its one ordered list of 7 `topic` entries, in the order of the infographic. It drives the drawer, the home page, prev/next, search (group `agent memory`), the sitemap, the precache, and the progress store (`localStorage` key `agent-memory-progress`).

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## Where it comes from`, `## How an agent gets it`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, always last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/agent-memory.test.ts`) checks the order. |
| Sources | Primary sources only: research papers on arXiv (CoALA, RAG, MemGPT, Generative Agents, …), the APA Dictionary of Psychology, and the Anthropic, LangChain, and Telnyx docs. No Neo Kim article lists the 7 types, so the infographic is named but not cited. If no source uses a memory name (for example "retrieval memory") or a mapping (for example CLAUDE.md as procedural memory), the page says that it is the tutorial's own view. |
| Research notes | `docs/superpowers/research/agent-memory-<slug>.md`, `agent-memory-<slug>.factcheck.md`, and `agent-memory-<slug>.voices.factcheck.md`, and the source overview `agent-memory-sources.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/agent-memory/topics.ts` and to `AgentMemorySlug`, create `content/agent-memory/<slug>.mdx`, and add its route to `scripts/agent-memory-route-map.json`. `npm test` checks that the three agree.

## How AI Agents Work Module

The How AI Agents Work module is the home at `/ai-agents/` and 10 topic pages at `/ai-agents/<slug>/`. Each page explains one part of the agent loop, in plain words for testers: `agent-basics`, `trigger`, `build-context`, `llm-decides`, `act-with-tools`, `stop-check`, `memory`, `guardrails`, `observability-and-evals`, and `final-output`. The topic list follows the infographic "How AI Agents Work" by Basia Kubicka ("Agent = model + a harness that runs a loop"). The module home names it. The pages do not cite it, and no text or art of it is copied.

`lib/ai-agents/topics.ts` defines the module (`AI_AGENTS`) with its one ordered list of 10 `topic` entries (no parts). Progress `localStorage` key `ai-agents-progress`. Search group `ai agents`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## How it works`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/ai-agents.test.ts`) checks the order. |
| Sources | Official docs and primary sources: Anthropic (Claude Code, the Claude API, Anthropic Engineering), OpenAI Agents SDK, LangGraph, modelcontextprotocol.io, GitHub docs, OpenTelemetry, OWASP, NIST. No third-party blogs or AI summaries. |
| Research notes | `docs/superpowers/research/ai-agents-<slug>.md`, `ai-agents-<slug>.factcheck.md`, and `ai-agents-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/ai-agents/topics.ts` and to `AiAgentsSlug`, create `content/ai-agents/<slug>.mdx`, and add its route to `scripts/ai-agents-route-map.json`. `npm test` checks that the three agree.

## AI/ML Testing Module

The AI/ML Testing module is the home at `/ai-ml-testing/` and 15 topic pages at `/ai-ml-testing/<slug>/`. It teaches AI and ML testing to testers: LLM behavior, prompt testing, evals with Promptfoo and DeepEval, hallucination checks, RAG, API, chatbot UI, LangChain, and LangGraph testing. The topic order follows the syllabus of the "AI & ML Testing Professional Course" (QodeBench, journeytoautomation.org): this first batch is Phase 1, course modules 1 to 5. The text is the tutorial's own. The design is `docs/superpowers/specs/2026-11-01-ai-ml-testing-module-design.md`.

`lib/ai-ml-testing/topics.ts` defines the module (`AI_ML_TESTING`) with 1 part ("Phase 1 — Foundations") and its one ordered list of 15 `topic` entries. A page is in the list only when its text exists. Progress `localStorage` key `ai-ml-testing-progress`. Search group `ai ml testing`.

| Rule | Detail |
|---|---|
| Generated pages | Do not edit `content/ai-ml-testing/*.mdx` by hand. Edit the page data in `scripts/ai_ml_testing_pages_p1*.py` (sources in `scripts/ai_ml_testing_sources.py`) and run `python3 scripts/ai_ml_testing_pages_gen.py`. Then run `python3 scripts/ai_ml_testing_gen.py`: it writes `scripts/ai-ml-testing-route-map.json` and `tests/ai-ml-testing.test.ts` from `lib/ai-ml-testing/topics.ts`. A page that changes after the module date gets its own date in its data (`updated="YYYY-MM-DD"`); without one, it shows the module date `UPDATED` of `scripts/ai_ml_testing_pages_gen.py`. |
| Page shape | `## In plain words`, `## How it works`, `## In practice` (ends with a "Tutorial advice" tip with no cites), `## Common mistakes`, `## What a tester can check`, `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/ai-ml-testing.test.ts`) checks the order. |
| Sources | Official docs of the named tools, OWASP, NIST, vendor docs, or the original paper on arXiv. No blogs, forums, news, or AI summaries. No prices. `python3 scripts/ai_ml_testing_check_sources.py` checks that each source URL resolves. |
| Research notes | `docs/superpowers/research/ai-ml-testing-<slug>.md`, `ai-ml-testing-<slug>.factcheck.md`, and `ai-ml-testing-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add its page data, add it to `lib/ai-ml-testing/topics.ts` and to `AiMlTestingSlug`, and run the two generators. `npm test` checks that the list, the files, and the route map agree.

## DevOps & Cloud Module

The DevOps & Cloud module is the home at `/devops/` and 24 topic pages at `/devops/<slug>/`, in 7 parts: DevOps and delivery (`what-is-devops`, `git-basics`, `git-workflows`, `ci-cd`, `gitops`), Containers (`docker-basics`, `docker-images-compose`, `docker-in-practice`), Kubernetes (5 pages), Cloud and AWS (5 pages), Infrastructure as code (`terraform-iac`, `ansible`), Operate and observe (`monitoring-observability`), and CNCF projects (3 pages). The module exists so that the KodeKloud Shorts that no other page of the site covers have a topic to sit under. All 24 pages are full lessons for testers: a lede, seven `##` sections with `<Voices>`, the sources, and then the reels (`docs/superpowers/specs/2026-11-15-devops-full-lessons-design.md` has the plan and what the first rounds taught).

`lib/devops/topics.ts` defines the module (`DEVOPS`) with its 7 parts and its one ordered list of 24 `topic` entries. It drives the drawer, the home page, prev/next, search (group `devops`), the sitemap, and the precache. It has no progress store. The strings are in `lib/devops/ui.ts` (`DEVOPS_UI`), and the Bangla twin is `DEVOPS_UI_BN` in `lib/bn/devops.ts`.

| Rule | Detail |
|---|---|
| Page shape | Every page has a lede that describes the page, then these sections in order: `What it is`, `How it works`, `Try it`, `How a tester uses it`, `Common mistakes`, `What a tester can check`, and `Key words`. A long section may be followed by a continuation section. Each section but `Key words` has `<Voices>`. `What a tester can check` is a callout titled `Tutorial advice` and `Key words` is a table, both with no cites. `npm test` (`tests/devops.test.ts`) checks the title, the sections, and that every source is cited (in the Technical panel of any section) and every cite has a source. |
| Sources | Each fact has a `<Cite>` to the official documentation of the tool or the foundation behind it. The Layman and Bangla voices cite only sources that the Technical voice cites. `python3 scripts/devops_claimcheck.py` looks each quote of the research notes up in the text of its source page. It needs a network. |
| Research notes | `docs/superpowers/research/devops-<slug>.md`, `devops-<slug>.factcheck.md`, and `devops-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. All 24 pages are done by that rule. Round 1 found 6 FAILs in the facts (5 ledes that named more than the page explains, and 1 sentence that dropped part of its source) and 46 in the voices; the pages were fixed from the reports and checked again by fresh agents (round 2 for all 24 pages, round 3 for 3 pages) under that strict voices standard. The standard was then changed (see below), the voices were rewritten, and fresh agents checked all 24 pages again (round 4 found 7 voices FAILs on 4 pages, which were fixed; round 5 checked all 24 pages after the last change) until both reports ended in `Open FAILs: 0`. A report keeps every round, as the checker wrote it. From round 6 (2026-11-15), the 5 pages of Part 1 were rewritten as full lessons and checked again by fresh agents, round after round, until both reports ended in `Open FAILs: 0` (rounds 6 to 8 for `what-is-devops`, to 10 for `git-basics` and `ci-cd`, to 12 for `gitops`, and to 16 for `git-workflows`); each round says what changed after it. From 2026-11-16, the 3 pages of Part 2 were rewritten and checked in the same way (rounds 6 to 8 for `docker-basics` and `docker-in-practice`, and to 11 for `docker-images-compose`); from round 10 of `docker-images-compose`, the brief names the labelled output of the page's own practice run as N/A, and says why. From 2026-11-18, the 5 pages of Part 3 were rewritten and checked in the same way (rounds 6 to 10 for `kubernetes-basics` and `kubernetes-security-troubleshooting`, to 8 for `kubernetes-architecture`, and to 9 for `kubernetes-networking-storage` and `kubernetes-operations`). From 2026-11-18, the 5 pages of Part 4 were rewritten and checked in the same way (rounds 6 to 8 for `cloud-concepts`, `aws-networking`, and `aws-identity-security`, to 10 for `aws-compute-storage`, and to 7 for `aws-data-serverless`); the practice runs of these pages need no AWS account, and a run that calls an API of the AWS CLI leaves `~/.aws/cli/cache/session.db`, which the page says. From 2026-11-19, the 2 pages of Part 5 were rewritten and checked in the same way (rounds 6 to 9 for `terraform-iac`, and to 9 for `ansible`); the practice runs of these pages need no cloud account and no remote host, and the run of `ansible` uses an empty `HOME` and says which file ansible-lint left in it, because Ansible and ansible-lint write under `~/.ansible` and `~/.cache`. From 2026-11-19, the page of Part 6, `monitoring-observability`, was rewritten and checked in the same way (rounds 6 to 13); its practice run starts a small web app, Prometheus, Alertmanager, and Loki on the machine with an empty `HOME`, and needs no cloud account, no container, and no remote host. The page says that the gRPC port of Loki listens on all addresses. From 2026-11-20, the 3 pages of Part 7 were rewritten and checked in the same way (rounds 6 to 7 for `cncf-build-deliver`, 7 to 11 for `cncf-runtime-data`, and 6 to 7 for `cncf-network-security-observability`). Their practice runs need no cloud account and no cluster that lives after the run: `cncf-build-deliver` writes a Helm chart and builds an image with `pack` (it needs the Docker daemon, and it removes what it added), `cncf-runtime-data` starts a containerd as a normal user and uses a short-lived kind cluster, and `cncf-network-security-observability` runs `istioctl`, OPA, `gator`, and Falco on local files with no cluster and no Docker. Round 6 of `cncf-runtime-data` (2026-11-15) checked the new source of its Rook sentence. The brief that the checkers got is `docs/superpowers/research/devops-factcheck-brief.md` (its second part is the brief of the full pages). The checkers were agents (claude-sonnet-5-5, tools Read, Grep and Glob, no web access) that saw only the page and the text of its sources, and a script looked each quote of a PASS up in those sources. No person has read the pages, and no person who reads Bangla has read the Bangla. The voices standard of rounds 1 to 3 was strict (the same facts as the Technical panel, none added, changed, or dropped). It left the Layman panel almost the same as the Technical text, so rounds 4 and 5 use the rule of the "Voices" section instead: the Layman and Bangla panels give no fact that the Technical panel does not give. The panels were rewritten in short sentences and plain words (10.3 words per sentence and 69% of the distinct words shared with the Technical panel, against 17.6 and 93% before, when 8 of the 24 pages had the same Layman and Technical text; the other modules that have an English Layman panel have 10 to 12 words and 47% to 95% shared, the Course module 95%; "shared" is the distinct words that both panels have, divided by the distinct words of either, and the figures are means over the pages). Each voices report lists what the plain text leaves out, so a person can read that part first. `build_devops` is not in the repo, so a reader who edits a page must write the new round by hand. |
| Reels | Every page is a shelf of KodeKloud Shorts. See "Reels", "Shelf pages". |

To add a topic, add it to `lib/devops/topics.ts` (with its part) and to `DevopsSlug`, create `content/devops/<slug>.mdx`, add its route to `scripts/devops-route-map.json`, and add its key to `lib/reels/devops.ts`. `npm test` checks that the list, the files, the route map, and the reels file agree.

## Security Testing Module

The Security Testing module is the home at `/security/` and 8 topic pages at `/security/<slug>/`. It teaches security and penetration testing to testers: `security-basics-and-lab`, `network-scanning-and-hardening`, `web-application-security`, `api-auth-database-security`, `ai-assisted-security-testing`, `devsecops-automation`, `cyber-law-and-data-protection`, and `pentest-capstone`. The topic order follows the 8 modules of the course "Cyber Security and Penetration Testing with AI" (Road to SDET), in their order. The module home names the course. The text is the tutorial's own, and no text of the course is copied.

`lib/security/topics.ts` defines the module (`SECURITY`) with its one ordered list of 8 `topic` entries (no parts). Progress `localStorage` key `security-progress`. Search group `security`. The strings are in `lib/security/ui.ts` (`SECURITY_UI`), and the Bangla twin is `SECURITY_UI_BN` in `lib/bn/security.ts`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words`, `## How it works`, `## In practice`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/security.test.ts`) checks the order, that every source is https, and that the Technical panels cite every source. |
| Sources | Primary sources only: NIST, OWASP, IETF RFCs, FIRST, the docs of the named tools (Nmap, Burp Suite, ZAP, Docker, Kali, Semgrep, Trivy, Gitleaks, GitHub), Anthropic docs, the EDPB, and the Bangladesh Gazette copies of the Acts that the Legislative and Parliamentary Affairs Division links (the bdlaws.minlaw.gov.bd pages are http, and `check_sources.py` needs https). A claim with no source is marked as the tutorial's advice, or dropped. |
| Lab safety | Every hands-on step targets the lab only (Juice Shop and crAPI in Docker, with ports published on `127.0.0.1`) under written rules of engagement. |
| Research notes | `docs/superpowers/research/security-<slug>.md`, `security-<slug>.factcheck.md`, and `security-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. No page is done by that rule yet: the writer checked each claim against the saved text of its source, but no independent check has run. |

To add a topic, add it to `lib/security/topics.ts` and to `SecuritySlug`, create `content/security/<slug>.mdx`, and add its route to `scripts/security-route-map.json`. `npm test` checks that the three agree.
## SDET Roadmap Module

The SDET Roadmap module is the home at `/sdet/` and 9 topic pages at `/sdet/<slug>/`. Its 20 steps follow the order of the curriculum of the course "Become an SDET Professional" (Road to SDET, Batch 21, roadtocareer.net). Only the order of the steps and the names of the subjects come from the course; the text is the tutorial's own, and the course page is not cited. The curriculum text that was read to plan the module is third-party text: keep it out of the repo. The design is `docs/superpowers/specs/2026-11-15-sdet-roadmap-module-design.md`.

`lib/sdet/topics.ts` defines the module (`SDET`) with 7 parts and its one ordered list of 20 entries: 9 `topic` entries (`api-testing-postman`, `javascript`, `typescript`, `sql-mysql`, `problem-solving`, `backend-node-express`, `frontend-nextjs`, `playwright-ui`, `playwright-api`) and 11 `link` entries to the modules and pages that already teach a step (Fundamentals, DevOps & Cloud, the Course, k6, Architecture, Linux, Security Testing, Interview, and the Case Study). Progress `localStorage` key `sdet-progress`: the 20 entry slugs, links too, as in the Course. Search group `sdet`. The strings are in `lib/sdet/ui.ts` (`SDET_UI`), and the Bangla twin is `SDET_UI_BN` in `lib/bn/sdet.ts`.

| Rule | Detail |
|---|---|
| Page shape | `## What it is`, `## How it works`, `## Try it`, `## How a tester uses it`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/sdet.test.ts`) checks the order, the title, the advice section, and that every source is cited and every cite has a source. |
| Sources | Each fact has a `<Cite>` to the official documentation of the tool, language, or standard (MDN, nodejs.org, typescriptlang.org, the MySQL 8.4 manual, expressjs.com, react.dev, nextjs.org, learning.postman.com, playwright.dev, and the OWASP Cheat Sheet Series). `dev.mysql.com` answers HTTP 403 to scripts, so the MySQL pages are cited at the Oracle-hosted copy of the same manual (`docs.oracle.com/cd/E17952_01/mysql-8.4-en/`). `nextjs.org` shows CLI commands in package-manager tabs, and its HTML holds only the first tab (pnpm): an `npx` command is cited at the Markdown view of the same page (the page URL plus `.md`). `python3 scripts/sdet_claimcheck.py` looks each quote of the research notes up in the text of its source page. |
| Try it | Every code block was run before it went into a page, and the research note of the page says how and what it printed. The targets are free and local or public demos: `demo.playwright.dev`, `postman-echo.com`, and a throwaway MySQL container. |
| Research notes | `docs/superpowers/research/sdet-<slug>.md`, `sdet-<slug>.factcheck.md`, and `sdet-<slug>.voices.factcheck.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. The brief that the checkers got is `docs/superpowers/research/sdet-factcheck-brief.md`. |

To add a topic, add it to `lib/sdet/topics.ts` (with its part) and to `SdetSlug`, create `content/sdet/<slug>.mdx`, and add its route to `scripts/sdet-route-map.json`. `npm test` checks that the list, the files, and the route map agree.

## Agentic QA Group

The Agentic QA group is the 7th tutorial group: parts 25 to 43 at `/agentic-qa/<slug>/`, after Case Study. It runs the whole agentic QA workflow, one stage a page: Claude for a tester, the workspace and its tools, the project and MCP setup, requirement analysis, test design and blast radius, test charters, test execution, a multi-agent system, Playwright with Claude, and a Playwright framework with the end-to-end workflow. The topic order follows the 10-module outline of an agentic QA course that the owner gave. Only the topic names come from it: the pages do not name the course, its school, or its website, and no course text is copied. The design is `docs/superpowers/specs/2026-11-15-agentic-qa-group-design.md`.

The pages are tutorial pages: `lib/nav.ts`, `content/agentic-qa/<slug>.mdx`, and `scripts/route-map.json`. A page links to the tutorial page that already explains a mechanism (for example `/extend/subagents/`) and goes broader on the QA work.

| Rule | Detail |
|---|---|
| Page shape | A lede, 4 to 8 topic sections, then `## Practice` (the tutorial's own exercise), `## Common mistakes`, and `## Key words` (a table, last). Each `##` section except `## Key words` has `<Voices>`. `npm test` (`tests/agentic-qa.test.ts`) checks the order of the group, the files, the route map, the titles, the last three sections, the voices, and that the cites and the sources agree. |
| Sources | Official docs and primary sources: code.claude.com/docs, playwright.dev, cli.github.com, docs.github.com, support.atlassian.com, modelcontextprotocol.io, the GitHub repo of each named tool (Superpowers, Context7, the CLAUDE.md management plugin, Caveman, graphify, Serena, agent-browser, the Atlassian and MySQL MCP servers, Playwright MCP and CLI), the ISTQB CTFL v4.0.1 syllabus and glossary, OWASP, and cucumber.io. No blogs, forums, videos, AI summaries, or prices. Every source was fetched on 2026-11-15. |
| Advice | Workflows, checklists, templates, and exercises are the tutorial's own, and a callout or a sentence says so. |
| dMoney | The practice app is the public repo `kawsar-95/genAI-project` at commit `51db34a`. Facts about it have no `<Cite>`, and a "Where these facts come from" callout says so, as on `/case-study/codebase-tour/`. No password, key, or env value of the repo is repeated. |
| Research notes | `docs/superpowers/research/agentic-qa-<slug>.md`, `agentic-qa-<slug>.factcheck.md`, and `agentic-qa-<slug>.voices.factcheck.md`; the checker briefs are in `agentic-qa-factcheck-brief.md`. A page is done only when both reports end with `Open FAILs: 0`, written by an agent that did not write the page. All 10 pages are done by that rule. Rounds 1 to 3 checked every page in full and found 181, 67, and 54 FAILs (most in the voices). Each full round found problems that the one before had missed, so the later rounds re-checked only the open rows and the changed lines, until 0 rows were open (round 4, 5, or 6). Each fix is listed in the research note. |

To add a page, add it to the `agentic-qa` group in `lib/nav.ts`, create `content/agentic-qa/<slug>.mdx`, add its route to `scripts/route-map.json`, and add its slug to `SLUGS` in `tests/agentic-qa.test.ts`.

## Architecture Module

The System Architecture Foundations module is the home at `/architecture/`, 19 topic pages, and a practice page with 30 questions, all at `/architecture/<slug>/`. It teaches the building blocks of system architecture in plain words for testers. The base is the owner's notes (`docs/superpowers/research/architecture-owner-notes.md`) and the owner's diagrams. The design is `docs/superpowers/specs/2026-10-20-architecture-module-design.md`.

`lib/architecture/topics.ts` defines the module (`ARCHITECTURE`) with its one ordered list (slug, title, description). It drives the drawer, the home page, prev/next, search (group `architecture`), the sitemap, the precache, and the progress store (`localStorage` key `architecture-progress`). The progress ids are the 19 topic slugs and `practice-01` … `practice-30`.

| Rule | Detail |
|---|---|
| Page shape | `## In plain words` (with the topic's `<MdxImage>`), `## When you need it`, `## A real-life example`, `## Common mistakes`, `## What a tester can check` (a "Tutorial advice" tip with no cites), `## Key words` |
| Sources | The owner's notes have no `<Cite>`, because they are not public. Each fact has a `<Cite>` to an official source: vendor docs, IETF RFCs, MDN, OpenTelemetry, Prometheus, or the Google SRE books. The LMS examples and the tester tips are the tutorial's own text. |
| Images | `<MdxImage src="/images/architecture/NN-<slug>.webp" alt="…" />`. `npm test` checks that each topic shows its own image and that each `src` is a file in `public/`. |
| Practice | `<PracticeQuestion n={k} topic="<slug>" question="…">` with the model answer as the body and the closing tag at column 0. The `[topic]` page passes the component. `npm test` checks the numbers 1–30 and the topic slugs. |
| Research notes | `docs/superpowers/research/architecture-<slug>.md` and `architecture-<slug>.factcheck.md` |
| Done | A page is done only when its fact-check report ends with `Open FAILs: 0`, written by an agent that did not write the page. |

To add a topic, add it to `lib/architecture/topics.ts` and to `ArchitectureSlug`, create `content/architecture/<slug>.mdx`, and add its route to `scripts/architecture-route-map.json`. `npm test` checks that the three agree.

## Reels

The topic pages of the Architecture, System Design, AI Engineering, AI Harnesses, AI Skills, AI Concepts, Agent Memory, How AI Agents Work, and AI/ML Testing modules, the stage pages of Linux, the chapter pages of Fundamentals, 18 topic pages of the Course, and the 24 topic pages of DevOps & Cloud end with a block of reels: short vertical videos (YouTube Shorts) by other creators. A reel is a link to someone else's work. It has no `<Cite>`, it is not in `page.sources`, and the fact-check rules of the page text do not cover it. The block says so.

| Rule | Detail |
|---|---|
| Data | `lib/reels/<module>.ts` (`architecture`, `system-design`, `ai-engineering`, `harness`, `ai-skills`, `ai-concepts`, `agent-memory`, `ai-agents`, `ai-ml-testing`, `linux`, `fundamentals`, `course`, `devops`): page slug → list of `Reel` (`id`, `title`, `channel`, `kind`, `lang`, `seconds`). The file of an AI, Linux, or Fundamentals module has a key for every page (the topic pages, the 12 stage slugs of Linux, the 11 chapter slugs of Fundamentals), with `[]` for a page that has no reel, so a forgotten page is a compile error and a test failure. `lib/reels/index.ts` has the registry (`REELS`, `reelsFor`). The type, the URL helpers, and `normalizeTitle` are in `lib/reels/reels.ts`. A page can have no reels. The block then shows nothing. The Course is a sparse module: `lib/reels/course.ts` has a key only for a topic that has a clip that fits (the other topics have no entry and no block). DevOps & Cloud is a shelf, see below. |
| Show | `FlatTopicPage` renders `ReelsSection` (`components/reels/`) between the done button and Sources. The MDX is not changed. The Linux stage page and the Fundamentals chapter page render the same block before their Sources. The block is outside `article[data-content]`, so "one section at a time" does not hide it, and it is not in "On this page". |
| Player | `ReelGrid` shows a poster for each reel: the title in a 9:16 box, with no thumbnail. Nothing is requested from YouTube until the reader presses Play. Then an `<iframe>` on `youtube-nocookie.com` replaces the poster. One reel plays at a time. "Watch on YouTube" stays under each reel for the no-JavaScript, offline, and blocked-embed cases. A page of 6 or more reels (only a shelf page has so many) shows the first 4; the rest are in a closed `<details>` under a button ("Show N more reels" and "Show fewer reels": `splitShelf` in `lib/reels/reels.ts`, `showMore` and `showFewer` in `REELS_UI`). The cards in the closed part are in the HTML, so they work without JavaScript and in find-in-page. Closing the `<details>` puts a reel that plays inside it back to its poster. One left-over reel is shown, not hidden, and a page of an ordinary module (4 reels at most) is never cut. |
| Strings | `lib/reels/ui.ts` and its twin `lib/bn/reels.ts` (`REELS_UI`), checked by `tests/i18n.test.ts`. Titles and channel names are not translated. |
| Picking | A reel is a real Short (`/shorts/<id>` answers 200) that is public, embeddable, 180 s or less, spoken in English or Bangla, and plays in the official player. At most 2 reels from one channel on a page (a shelf is the exception). An id is listed once on the whole site. The title is the published title with hashtags and emoji removed, nothing else changed. |
| Live check | `node scripts/check-reels.ts` asks YouTube about each reel (embeddable, same title and channel, still a Short). Exit 0: all fine. Exit 1: a reel has a problem. Exit 2: the check could not be done (YouTube answered HTTP 429, or a control request showed that the Shorts test cannot be trusted). It is gentle (2 requests at a time, a pause between them, stops at the first 429) and asks twice before it says that a reel is not a Short, because one fast run reported real Shorts as normal videos and a slower rerun did not (the cause was not found). Run it after a change and now and then, because a creator can delete or restrict a video. It needs the network, so it is not part of `npm test` or the deploy. |

**Shelf and sparse modules.** DevOps & Cloud (`devops`) is a shelf: its topic pages exist to hold KodeKloud's Shorts that no other page of the site covers (Git, CI/CD, Docker, Kubernetes, AWS, Terraform, Ansible, monitoring, the CNCF projects). Every reel of the module is by KodeKloud, so its pages are not held to 4 reels or to 2 reels from one channel; `tests/reels.test.ts` allows 2 to 20 reels on a shelf page (the largest has 16), and wants one channel for the whole module. `SHELF_MODULES` there names the shelf modules, and naming another one is a decision, not a convenience. On a shelf page the explainers come first, and the lab walkthroughs follow in series order. The Course (`course`) is sparse (`SPARSE_MODULES`): only a topic that is a key in its data file has a block, and it follows the 2 to 4 rule like any other page. All other modules keep the rules above. `docs/superpowers/research/reels-review.md` has one row for each reel, and `kodekloud-shorts-catalog.md` lists every Short of the KodeKloud channel with the page that shows it or the reason that it does not.

To add a reel, add its entry to the list of its page, then run `npm test` and `node scripts/check-reels.ts`. `tests/reels.test.ts` wants 2 to 4 reels on every page that has reels: the topic pages of the modules, the 12 Linux stages, the 11 Fundamentals chapters, and the Course topics that have an entry (a shelf page may have up to 20). A page with fewer is listed in `THIN_PAGES` there with its exact count, and the test fails in both directions, so delete the entry when the page reaches 2. To give another flat module reels, add a data file with its slugs and one line to `REELS` in `lib/reels/index.ts`.

## Voices

A `##` section can have 3 voices of its text: Technical (the current text), `সহজ English` (plain English), and `বাংলা` (Bangla). 317 pages have voices: every MDX page in `content/` (the 43 tutorial pages, the 15 System Design cases, the 11 Fundamentals chapters, the 20 Architecture pages, the 40 Course topics, the 20 k6 topics, the 28 AI Engineering topics, the 6 AI Harnesses topics, the 20 AI Skills pages, the 9 AI Concepts topics, the 7 Agent Memory topics, the 10 AI Agents topics, the 47 AI/ML Testing topics, the 24 DevOps & Cloud topics, the 8 Security Testing topics, and the 9 SDET Roadmap topics). Every `##` section has voices except `## Key words`. In a Fundamentals topic, the notes and ISTQB versions are inside the voices. The Linux stage pages are command sheets, not MDX: they have no voices, and the header button switches their English and Bangla glosses (see "Command sheets"). A new page with voices needs its own `<group>-<slug>.voices.factcheck.md`. The design is `docs/superpowers/specs/2026-10-20-voices-design.md`.

### What the reader sees

| Part | Behavior |
|---|---|
| Switcher | A group of 3 buttons under the `##` heading: `Technical`, `সহজ English`, `বাংলা`. Each extra text shows alone, in a tinted box with a 3 px left border and a title. The Left, Right, Home, and End keys move the selection. Only the selected button is in the tab order. |
| `বাংলা` header button | `VoiceToggle` sets the site-wide default voice. The text is `বাংলা` if the default is Technical, and `English` if the default is Bangla. A click saves `bangla` or `technical` in `localStorage` key `voice`, removes `linux-voice` (the old key of the removed Linux lesson pages), and sets `data-voice-default` on `<html>`. Every section follows the new default. The button has no `aria-pressed`. Its accessible name starts with the visible word (WCAG 2.5.3 Label in Name): `voiceToBangla` and `voiceToTechnical` in `lib/ui.ts`. |
| Section choice | A click on the switcher changes one section only. If the site-wide default changes, every section goes back to the default. |
| Bangla default | `বাংলা` moves to the first position of each switcher. |
| Install button | `InstallButton` shows only after the browser fires `beforeinstallprompt` (Chromium). If the event comes before hydration, the head script `INSTALL_CAPTURE_SCRIPT` (`lib/pwa-install.ts`) keeps it, and the button reads it on mount. A click shows the install prompt. Other browsers use their own menu. |

The `বাংলা` header button also changes the fixed UI text (see "UI text in Bangla"). Titles of pages, stages, chapters, and topics, their descriptions, and the module names stay in English. There is one URL for each page. There is no `/bn/` copy.

### UI text in Bangla

| Part | Detail |
|---|---|
| Twin files | Each English UI object has a Bangla twin in `lib/bn/` (`SHELL_BN` for `lib/ui.ts`, `HOME_UI_BN`, `DASHBOARD_UI_BN`, `LINUX_UI_BN`, …). `Bn<T>` (`lib/bn.ts`) gives the twin the same keys, so a missing key is a compile error. `tests/i18n.test.ts` checks the shape at run time. |
| Text nodes | `<T en={…} bn={…} />` (`components/i18n/T.tsx`) renders both spans. CSS shows one from `html[data-voice-default]`, so there is no flash and it works in server components. |
| Attributes | `useBn(en, bn)` (`components/i18n/useBn.ts`) for `aria-label`, `title`, `alt`, and `confirm()`. Client components only. A server component uses `aria-labelledby` that points to an `sr-only` `<T>`. |
| To add UI text | Add the English string to its `*_UI` object, add the Bangla string to the twin in `lib/bn/`, and render it with `<T>`. |

### How to write voices

Put `<Voices>` directly after the `##` heading:

```mdx
## How a load balancer picks a server

<Voices>
<Technical>

The current text, cites, code blocks, callouts, and ### headings.

</Technical>
<Layman>

Plain English text.

</Layman>
<Bangla>

বাংলা ব্যাখ্যা।

</Bangla>
</Voices>
```

| Rule | `npm test` checks it |
|---|---|
| `<Voices>` is the first element after a `##` heading and ends before the next `##` heading. | yes |
| A block has one `<Technical>`, one `<Layman>`, and one `<Bangla>`, in this order. | yes |
| Inside `<Voices>`, each non-blank line is in a panel. Only blank lines can come between the panels. | yes |
| No non-blank line comes after `</Voices>` and before the next `##` heading or the end of the file. A `##` section has one `<Voices>` block at most. | yes |
| A `<Layman>` or `<Bangla>` body is not empty (not only blank lines). | yes |
| Each tag is alone on its line at column 0. A blank line follows each opening panel tag and comes before each closing panel tag. | yes |
| `<Layman>` and `<Bangla>` have no Markdown heading, so the "On this page" outline does not change. A `###` heading in `<Technical>` is allowed. | yes |
| A `<Cite n>` in `<Layman>` or `<Bangla>` uses only an `n` that `<Technical>` of the same block cites. | yes |
| `<Layman>` is in English: at most 2 % of the letters that a reader reads are Bangla. `<Bangla>` is in Bangla: at least 20 % of them are. Code, inline code, tags, link targets, and URLs do not count (`banglaShare` in `lib/voice-source.ts`). | yes |
| `<Layman>` and `<Bangla>` give no fact that `<Technical>` does not give. | no (fact check) |
| Commands, flags, paths, product names, and common technical terms stay in English in the Bangla text. | no (fact check) |
| Course pages only: the Bangla text follows the term style of systemdesignbangla.com. Common concept words are in Bangla letters (for example ক্যাশ, ডেটাবেস, লোড ব্যালেন্সার, মাইক্রোসার্ভিস). Acronyms, protocol, product, command, flag, path, and code names stay in English (DNS, TCP, SQL, Redis, `EXPIRE`). The reader is addressed with আপনি. This is a style rule only: no text of that site is copied. | no (fact check) |

`tests/voice-source.test.ts` checks every `content/**/*.mdx` file with `lib/voice-source.ts`. It is a line scan, not an MDX parser. It ignores tags in fenced code blocks and in inline code. The rules about text outside a panel and after `</Voices>` also ignore the lines of fenced code blocks. A section without `<Voices>` renders as before.

### How it works

| Part | Detail |
|---|---|
| `lib/voice.ts` | The types, the labels, `VOICE_STORAGE_KEY` (`voice`), `resolveVoiceDefault`, `voiceOrder`, `isPanelVisible`, `switchStyle` (the colors of the selected switcher button), and `VOICE_INIT_SCRIPT`. Only the stored value `bangla` gives Bangla. Any other value gives Technical. |
| `components/voice/useVoiceDefault.ts` | A `useSyncExternalStore` hook on `data-voice-default` of `<html>`. A `storage` event of another tab updates it. `setVoiceDefault` sets the attribute and saves the value. A blocked storage does not throw. |
| `components/voice/useRevealTarget.ts` | The reveal of `Voices`: a hash or an in-page link into a hidden panel selects that panel and scrolls to the target. A target in a visible panel changes nothing. |
| `components/voice/Voices.tsx`, `VoiceSwitcher.tsx`, `panels.tsx` | `Voices` holds the state of one section. `Technical`, `Layman`, and `Bangla` render `<div data-panel="…">`. `Layman` and `Bangla` add the tinted box and the title. `Bangla` adds `lang="bn"`. |
| `components/layout/VoiceToggle.tsx`, `InstallButton.tsx` | The 2 header buttons. |
| No flash | `VOICE_INIT_SCRIPT` runs in `<head>` after the theme script and sets `data-voice-default` before the first paint. Before hydration, a `.voices` wrapper has no `data-voice`. The CSS then shows the panel of `html[data-voice-default]`. After hydration, the wrapper has `data-voice` and the CSS uses it. The switcher is hidden (`visibility`) until the wrapper has `data-voice`. `tests/voice.test.ts` checks that the script and `resolveVoiceDefault` agree. |
| Motion | A panel that the reader selects fades in (180 ms). The site default shows with no motion. The fade is off if the reader asks for reduced motion. |
| Reveal | If the URL hash, or a click on an in-page `#` link, targets an element in a hidden panel, the section shows that panel and the page scrolls to the element. A target in a visible panel does nothing. |
| "On this page" | `SectionNav` skips a heading with no box (`getClientRects().length === 0`), so a heading in a hidden panel is never current. |
| Search | `lib/search.ts` removes the JSX tags and keeps the text. The Layman and Bangla texts go into the doc of their `##` section. |

### Fact check

Every page with voices has a report: `docs/superpowers/research/<group>-<slug>.voices.factcheck.md`. An agent that did not write the voices checks them against the Technical text of the same section. The report ends with `Open FAILs: N`. A page with voices is done only when `N` is 0. This is separate from the report of the Technical text.

### Split sections

A long section may be split into two `##` sections, so that a reader sees one topic at a time. The first part keeps its heading and anchor, the second has its own heading and its own `<Voices>` block, and the panels are cut between blocks with no text rewritten. In a module with a fixed page shape (`tests/shape.ts`, `sectionsWithSplits`), a continuation section may sit between the first and the last section of the shape; the shape sections stay in order. Add a "Section split" round to the fact-check report of the page (no claim changes, so a script check of the words is enough).

### No voices

| Part | Why |
|---|---|
| `## Key words` sections and the `## Sources` area | The terms and the source list stay as they are. |

Case Study pages (parts 18 and 20–24): the voices restate the workspace facts of the Technical text. They add no new workspace fact.

## How to Add a Page

Do all three steps. Each step is required.

1. Create `content/<group>/<slug>.mdx` from the page template below.
2. Add the page to its group in `lib/nav.ts` (`slug`, `title` for the drawer, `description` and `tagline` for the home page). The position in the list sets the part number. The part count in the footer and in the search dialog comes from this list.
3. Add `"/<group>/<slug>/": "/<group>/<slug>/"` to `scripts/route-map.json`. The map is an identity map: each key is the same route as its value. `check_routes.py`, `check_outline.py`, and `check_sources.py` read only the values in this file. A page that is not in it gets no check.

### Page template

The order is fixed:

```mdx
export const metadata = { title: '…', description: '…' }
export const page = {
  updated: '2026-10-10',
  sources: [
    { title: '…', publisher: '…', url: 'https://…', accessed: '2026-10-10' },
  ],
}

# Title

Lede paragraph (one paragraph).

<PageMeta />

## First section
```

- `metadata` sets the HTML title and description.
- `page.updated` is a `YYYY-MM-DD` date. The meta line shows it as `updated Oct 2026`.
- `page.sources` is the numbered source list at the end of the page. Source k gets the id `src-k`.
- `<PageMeta />` renders the meta line: `N sections · N sources · updated Mon YYYY · Suggest an edit`. The edit link is `editUrl(group, slug)`, the MDX file on GitHub.
- The first paragraph after the `#` heading gets the lede style.

Then run `npm test`, `npm run build`, and the checks below.

| Mistake | What catches it |
|---|---|
| The MDX file is missing, or the `.mdx` file is not in `lib/nav.ts` | `npm test` (`PAGES lists exactly the content/**/*.mdx files`). A nav entry without a file also fails `npm run build`. |
| The MDX file has no `export const metadata` | `npm test` (`every MDX file exports its metadata`) |
| No `page.sources`, no `<PageMeta />`, a `<Cite n>` without a source, or a source without a cite | `check_sources.py out` |
| The route is not in `scripts/route-map.json` | `npm test` (`every href is /<group>/<page>/ and is a known route`) |
| A route in `scripts/route-map.json` has no built page | `check_routes.py out` |

To add a group, add it to `SOURCE` in `lib/nav.ts` and to the `GroupSlug` type, and create the folder in `content/`.

## MDX Components

`mdx-components.tsx` registers the components. MDX files use them without an import.

| Component | Use |
|---|---|
| `Callout` (`type`: `note` default, `tip`, `warning`, `danger`; optional `title`) | A note box with an icon: 3 px left border and an 8 % tint of the type color. `info` is an alias of `note`, and `error` is an alias of `danger`. |
| `CardGrid` (`cols`: 1–4, default 2) | A grid of cards. One column on phones. |
| `InfoCard` (`title`, optional `subtitle`, optional `tone`: `good` or `bad`) | A raised card with a Markdown body. `tone="good"` adds a green top border and a ✓; `tone="bad"` adds a red top border and a ✗. Screen readers hear "Do" or "Don't". |
| `Cite` (`n`) | A small `[n]` link to source n of `page.sources` (`#src-n`). Put it after the claim that it supports. |
| `Version` (`of`: `notes` or `istqb`) | One version of a Fundamentals topic. See "Fundamentals Module". |
| `MdxImage` (`src`, `alt`), or a Markdown image | An image from `public/`, with the base path added. A text link below the image opens the file in full size. |
| The Fundamentals diagrams | Inline SVG diagrams with a visible description. See "Fundamentals Module". |
| Fenced code block | Shiki colors, a language label (hidden for `text`) and a Copy button |
| GFM table | A raised box that scrolls sideways. Below 640 px, each row is a card, and each cell shows its column name above its value. |
| `MdxImage` (`src`, `alt`, optional `width` and `height`), also the mapping for Markdown images `![alt](/images/…)` | An `<img>` with lazy loading and a text link "Open the image in full size" below it. It adds the base path to `src` and to the link, because a plain `<img>` does not get it. Give `width` and `height` (use `<MdxImage … />`) so that the page does not jump while the image loads. Write `alt` as a short description and add a text description in a `<details>` block for a dense image. |

Code blocks stay dark in both themes. Use fenced code blocks for code, prompts, diagrams and trees.

MDX gotcha: when a component body ends in a Markdown list, put the closing tag at column 0. An indented closing tag becomes part of the last list item and breaks the body. This applies to `Callout`, `InfoCard`, and `<details>`.

Do not use inline `style={{...}}`, Bootstrap, Font Awesome or icon packages in content.

Use the Callout types this way: `note` for background, `tip` for a suggestion or an example, `warning` for a common mistake, `danger` for a risk of data loss or a security risk. If a callout gives the tutorial's own advice and not a fact from a source, say so in the callout.

## Content Workflow

Every factual claim on a page has a source. A claim is a version, a command, a flag, a path, a price, a limit, or a behavior.

| Rule | Detail |
|---|---|
| Source order | Official docs first: `code.claude.com/docs`, `platform.claude.com/docs`, `modelcontextprotocol.io`, `playwright.dev`, and the GitHub repos of the named tools. Then primary sources: vendor docs, ISTQB/ASTQB. No blogs, forums, or AI summaries. |
| Cite | Each changed or new claim has a `<Cite n={k} />` to an entry in that page's `page.sources`. |
| Case study | Facts about the private practice workspace (parts 18 and 20–24) have no `<Cite>`. A separate agent checks them against the workspace files. See section 5 of the case study spec. |
| Research notes | `docs/superpowers/research/<group>-<slug>.md`: the sources (S1, S2, …) and a claims table with quotes. Write it before the page. |
| Fact-check report | `docs/superpowers/research/<group>-<slug>.factcheck.md`: one row per claim with the cite, a PASS or FAIL verdict, and the quote. It ends with `Open FAILs: N`. |
| Done | A page is done only when its fact-check report ends with `Open FAILs: 0`. |

To change a page:

1. Update the research notes with the new source and quote.
2. Change the MDX. Add or update the `<Cite n>` and the `page.sources` entry. Set `page.updated`.
3. Fact-check each changed claim against its source. Fix each FAIL and check again.
4. Run `npm run build` and `python3 scripts/check_sources.py out`.

## Frontend Design Engineering Rules

These rules sit on top of the rest of this file. They govern any work that
touches a page's look or behaviour.

### Setup

The three agent skills are vendored under `.claude/skills/` and are not
committed. `skills-lock.json` is committed, so a fresh clone restores them:

```bash
npx skills experimental_install
```

This installs `impeccable`, `design-taste-frontend`, and
`web-design-guidelines`. The Playwright MCP server is in `.mcp.json` and
Claude Code asks for approval once per project on first run.

### 1. Design system grounding

- Read `DESIGN.md` before creating or modifying any UI component. Its tokens
  are normative: the exact hex colors, the type scale, the spacing steps, the
  radii, and the shadows.
- Use the Tailwind token, never a raw hex. `text-text-dim`, not `#b8bfc7`. If
  no token fits, add the token to `app/globals.css` first, in both themes.
- Keep both themes in step. A change to `:root` needs the same change to
  `:root[data-theme="light"]`, and `npm test` must still pass.

### 2. Anti-slop governance

- Never use a generic purple-to-blue gradient on a headline. The accent is a
  single flat teal (`--accent`).
- Never put an emoji in a tile above a feature heading. Use an inline SVG or
  the `bg-accent-soft` accent mark.
- Before shipping a UI change, run the Impeccable checks that fit the change:
  `/audit` for technical quality (accessibility, performance, theming),
  `/polish` for the final alignment and spacing pass, `/typeset` for
  typography, `/harden` for error, overflow, and edge-case states.
- The Impeccable commands are at `.claude/skills/impeccable/`. Run
  `.claude/skills/impeccable/scripts/impeccable context` once at the start of a
  session, then the slash command. The mechanical detector is
  `.claude/skills/impeccable/scripts/impeccable detect --json <targets>`; run
  it once after the UI work is finished, not during concept selection.
- The Taste skill is at `.claude/skills/design-taste-frontend/`. It is for
  art direction on a page, not for this site's existing shell: use it only for
  a genuinely new public-facing page, and keep the site's palette and type
  with `node .claude/skills/design-taste-frontend/scripts/draw.mjs --keep palette,type`.
- This site is a **Read** surface, so structure for comprehension first.

### 3. UX and accessibility

- Every interactive button and close icon has a hit target of at least
  24×24px, and 44×44px on a touch screen.
- Never disable browser zoom. `user-scalable=no` and `maximum-scale=1` are
  forbidden.
- Every interactive element has a visible focus ring. The global
  `:focus-visible` rule draws a 2px `--accent` outline with a 2px offset; never
  set `outline: none` without a replacement.
- An accessible name must contain the visible label text (WCAG 2.5.3). Use
  `useBn(en, bn)` from `components/i18n/useBn.ts` for `aria-label`, `title`,
  `alt`, and `confirm()`.
- The site is a static export with no backend round-trip, so there is no
  pending state to wait for. Do not add a spinner to an action that is not
  actually pending.

### 4. Closed-loop browser QA

- After building or updating a page, open the running site with the Playwright
  MCP server (configured in `.mcp.json`): `npm run dev`, then drive
  `http://localhost:3000` and the route you changed.
- Click the interactive elements, take a real browser screenshot, and check
  that no close button or CTA overflows its card or overlaps text.
- Check both themes (`data-theme="dark"` and `data-theme="light"`) and the
  phone width (390px).
- Fix every visual bug before the task is done.

## Design

- `DESIGN.md` at the project root is the machine-readable token spec: the
  colors, the type scale, the radii, the spacing steps, and the component
  variants, each one with the reasoning behind it. Read it before you write or
  change any UI. It lints with `npx -y @google/design.md lint DESIGN.md` and
  must stay at 0 errors. Its token values are the dark theme's, because dark is
  the server default; the light theme redefines the same names.
- The look follows https://www.systemdesignbangla.com/ (a style reference only; no CSS, text, or art is copied). The design is `docs/superpowers/specs/2026-10-21-reference-redesign-design.md`.
- The tokens are CSS variables on `:root` in `app/globals.css`: dark (the server default) and light. Light is warm paper (`#faf7f2`) with white cards; dark is blue-black (`#0e1115`). The accent is teal, `--accent-2` is amber. `@theme inline` maps them to Tailwind colors (`bg-bg-raised`, `text-text-dim`, `text-accent`, `text-accent-2`, `bg-accent-soft`, …) and the shadows `--raise-sm/md/lg` to `shadow-sm/md/lg`.
- Breakpoints: `nav` (75rem) shows the top nav and hides the menu button; `wide` (90rem) shows the label of the search trigger.
- Surfaces: an index (the home page, Contents, a module home, the dashboard) is a ruled list or a ruled block, not a grid of boxes. A box is for content: code, a table, a callout, a voice panel, a reel poster, a command card. A module, a page, or a count is not listed twice on one surface: the home page and /contents/ list the modules, so the footer and the left list do not. No emoji in the page chrome (tools, tiles, pills). `docs/superpowers/specs/2026-11-07-declutter-design.md` has the measured reason.
- `.btn`, `.btn-primary`, `.btn-outline`, `.btn-ghost`, `.btn-sm`, `.hero-grid-bg`, and `.hero-mark` are in `app/globals.css`.
- The theme is on `<html data-theme>`. The server HTML has `data-theme="dark"`. The init script in `lib/theme.ts` runs in `<head>` before the first paint: a saved choice (`localStorage` key `theme`) wins, else it follows `prefers-color-scheme`. `tests/theme.test.ts` checks that the script and `resolveTheme` agree.
- Fonts come from `next/font/google`: Crimson Pro (display, `--font-crimson`), Inter (body), JetBrains Mono (labels).
- Voices: the tokens `--voice-layman` and `--voice-bangla` (both themes, Tailwind `voice-layman` and `voice-bangla`) color the extra panels and the switcher. Noto Sans Bengali (`preload: false`, variable `--font-noto-bengali`) comes after each Latin font in the font stacks. The browser loads it when Bengali text first shows. The header button shows `বাংলা` on every page, so every reader downloads the font one time. `preload: false` prevents a preload warning and a high-priority fetch. The voice head script (`VOICE_INIT_SCRIPT`) runs after the theme script and sets `data-voice-default` on `<html>`. The server HTML has `data-voice-default="technical"`.
- Every text color has 4.5:1 contrast or more on `--bg`, `--bg-raised`, and `--bg-raised-2` in both themes. `tests/contrast.test.ts` checks this from `app/globals.css`.

## PWA

The site installs as an app and is offline first.

- The service worker caches the app shell at install (`precacheUrls`: the home page, the contents, dashboard and interview pages, the offline page, the manifest, the icons), with the build files and the `/images/` files that their HTML uses (`assetPattern`). When it activates, it also caches the page that is open in each tab, because the first page of a new reader was loaded before the worker existed.
- Pages, RSC payloads, and the search index use stale-while-revalidate: the cache answers first, and the worker updates the cache from the network in the background. The cache key has no query string. Files in `/_next/static/` use cache first, because their names have a content hash.
- Offline, a page that is not in the cache gets the offline page (`/offline/`, `app/(site)/offline/page.tsx`). A 404 answer of the server is passed on as it is.
- Each build writes a new cache version into `/sw.js`. The browser finds the new `/sw.js` on the next visit. Its install caches the shell again, and it deletes the old caches.
- `tests/pwa.test.ts` runs the worker source with a fake `caches` and `fetch`.
- Only production builds register the service worker. `npm run dev` has none. To test it, run `npm run build` and serve `out/`.
- A new page in `lib/nav.ts`, a new stage in `lib/linux/stages.ts`, a new chapter in `lib/fundamentals/chapters.ts`, or a new page of a flat module in `lib/modules/registry.ts` needs nothing for the service worker: a page is cached when the reader first opens it.

## Environment Variables

Both variables are optional. The build passes without them. `lib/site.ts` reads them.

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sets `metadataBase`, canonical URLs, Open Graph data, `sitemap.xml` entries, and the `robots.txt` sitemap line. |
| `NEXT_PUBLIC_GA_ID` | Adds Google Analytics. |

## Checks

| Command | Purpose |
|---|---|
| `npm test` | Unit tests for `lib/home.ts`, `lib/nav.ts`, `lib/outline.ts`, `lib/page.ts`, `lib/pwa.ts`, `lib/sitemap.ts`, `lib/reading.ts`, `lib/search.ts`, `lib/theme.ts`, `lib/ui.ts`, the Linux data (`tests/linux-data.test.ts`), progress (`tests/linux-progress.test.ts`), and command sheets (`tests/linux-sheets.test.ts`: the shape and limits; `tests/linux-sheets-warn.test.ts`: the red `!`; `tests/verify-linux-sheets.test.ts`: the verifier on a fixture), the Fundamentals data, version logic, and chapter structure (`tests/fundamentals-*.test.ts`), the System Design data, search, and precache (`tests/system-design.test.ts`), the Architecture data, images, practice questions, search, and precache (`tests/architecture.test.ts`), the reels data, wiring, and live-check logic (`tests/reels.test.ts`), the Course data, page shape, search, and precache (`tests/course.test.ts`), the k6 data, page shape, search, and precache (`tests/k6.test.ts`), the AI Engineering data, page shape, search, and precache (`tests/ai-engineering.test.ts`), the DevOps & Cloud data, page shape, cites, search, and precache (`tests/devops.test.ts`), the Security Testing data, page shape, cites, progress ids, search, and precache (`tests/security.test.ts`), the Agentic QA group order, files, route map, titles, last three sections, voices, and cites (`tests/agentic-qa.test.ts`), the SDET Roadmap data, page shape, cites, advice, progress, search, and precache (`tests/sdet.test.ts`), the voice helpers and head script (`tests/voice.test.ts`), the sidebar state, head script, and wiring (`tests/sidebar.test.ts`), the authoring rules of `<Voices>` in every MDX file (`tests/voice-source.test.ts`), the contents page and stats (`tests/contents.test.ts`), the top nav (`tests/header-nav.test.ts`), the token contrast (`tests/contrast.test.ts`), the color tokens of `DESIGN.md` against `app/globals.css` (`tests/design-tokens.test.ts`), and the page and route-map lists |
| `python3 -m unittest scripts/test_checks.py` | Unit tests of the Python checks |
| `python3 -m unittest scripts/test_linux_scripts.py` | Unit tests of `linux_fetch.py` and `linux_overlap.py` |
| `node scripts/verify_linux_sheets.mjs [stage ...]` | Fetches the pages that the cards of the Linux sheets cite, and checks that each command, subcommand, and flag of a row is in their text. It needs the network. The cache is `node_modules/.cache/linux-sheets` (or `LINUX_SHEETS_CACHE`). It is not part of `npm test`; `tests/verify-linux-sheets.test.ts` tests it on a fixture. |
| `python3 -m unittest scripts/test_ai_ml_course_fetch.py` | Unit tests of `ai_ml_course_fetch.py` |
| `python3 scripts/ai_ml_course_fetch.py <out-dir>` | Scrapes the AI & ML Testing course syllabus (Phase 1 and Phase 2) from journeytoautomation.org into `<out-dir>/ai-ml-testing-syllabus.{json,md}`. The page is a client-side React app, so the script reads the syllabus out of the JavaScript bundle the page loads. It is third-party text, so keep the output out of `content/`. |
| `python3 -m unittest scripts/test_devops_claimcheck.py` | Unit tests of `devops_claimcheck.py` |
| `python3 scripts/devops_claimcheck.py [slug ...] [--cache DIR]` | For each DevOps & Cloud page, looks each quote of its research note (`docs/superpowers/research/devops-<slug>.md`) up in the text of the source page that it cites. It does not read a page for meaning. It needs a network, or a cache (`node_modules/.cache/devops-claimcheck`, `DEVOPS_CLAIMCHECK_CACHE`, or `--cache`). Exit 1: a quote is missing. Exit 2: a source could not be fetched. |
| `python3 -m unittest scripts/test_sdet_claimcheck.py` | Unit tests of `sdet_claimcheck.py` |
| `python3 scripts/sdet_claimcheck.py [slug ...] [--cache DIR] [--fresh]` | The same check for the SDET Roadmap pages (`docs/superpowers/research/sdet-<slug>.md`). It also checks that every source of a page has a claim, and prints the lowest word overlap of a cited Technical sentence with its source. Cache `node_modules/.cache/sdet-claimcheck` (or `SDET_CLAIMCHECK_CACHE`, or `--cache`); `--fresh` fetches every source again. Exit 0, 1, or 2, as `devops_claimcheck.py`. |
| `python3 scripts/check_routes.py out` | Lists each route from `route-map.json`, `linux-route-map.json`, `system-design-route-map.json`, `fundamentals-route-map.json`, `architecture-route-map.json`, `course-route-map.json`, `k6-route-map.json`, `ai-engineering-route-map.json`, `harness-route-map.json`, `ai-skills-route-map.json`, `ai-concepts-route-map.json`, `agent-memory-route-map.json`, `ai-agents-route-map.json`, `ai-ml-testing-route-map.json`, `devops-route-map.json`, `sdet-route-map.json`, `contents-route-map.json`, `dashboard-route-map.json`, and `interview-route-map.json` that has no page in `out/` |
| `python3 scripts/check_links.py out` | Lists broken internal links and assets |
| `node scripts/check-reels.ts` | Asks YouTube about every reel (embeddable, same title and channel, still a Short). Exit 0 fine, 1 a reel has a problem, 2 the check could not be done. Needs the network, so it is not part of `npm test` or the deploy. See "Reels". |
| `python3 scripts/check_outline.py out` | Checks that each "On this page" link points to an element id |
| `python3 scripts/check_sources.py out` | Checks each tutorial page, each Linux stage page, each System Design case page, each Fundamentals chapter page, each Architecture page, each Course page, each k6 page, each AI Engineering page, each AI Harnesses page, each AI Skills page, each AI Concepts page, each Agent Memory page, each AI Agents page, each DevOps & Cloud page, each Security Testing page, and each SDET Roadmap page: one meta line with `updated Mon YYYY`, 1 or more sources, a `#src-k` target for each `[k]` cite, a cite for each source, and `https://` source links |
| `scripts/compare_text.py` | Historical record of the phase-3 migration. It cannot run now. See below. |

The Python scripts need only Python 3. Run the `out` checks after `npm run build`.

Run `check_sources.py` without flags. The normal command is `python3 scripts/check_sources.py out`, and it must print `OK <N> pages checked, 0 skipped`, where N is the number of content pages (329 today). The `--allow-missing` flag skips a page that has no meta line and no sources. It exists for skeleton pages during a rewrite and for the unit tests. Do not use it for a release.

`compare_text.py` is a historical record of the phase-3 migration. It compared the visible text of the old build (`.baseline/out`) with the new build. `.baseline/out` is deleted, and the old routes no longer exist, so the script cannot run now.

## Docs

- `docs/superpowers/specs/2026-10-09-editorial-redesign-design.md` is the design of the editorial shell (phase 3).
- `docs/superpowers/plans/2026-10-09-editorial-redesign.md` is its plan.
- `docs/superpowers/specs/2026-10-09-nextra-reorganization-design.md` and `docs/superpowers/plans/2026-10-09-nextra-reorganization.md` are the earlier migration to the grouped URLs.
- `docs/superpowers/audits/2026-10-09-content-audit.md` lists the outdated claims in the old tutorial text. Its "Resolution (2026-10-10)" section maps each High and Med row to the new page that fixes it.
- `docs/superpowers/specs/2026-10-10-content-refresh-design.md` and `docs/superpowers/plans/2026-10-10-content-refresh.md` are phase 2 (content refresh): the 17 pages, the cite and sources model, and the reading aids.
- `docs/superpowers/specs/2026-10-10-case-study-design.md` and `docs/superpowers/plans/2026-10-10-case-study.md` are the Case Study group (parts 18–24). Its spec section 3 has the publishing rules for facts from the private practice workspace. Section 5 says how those facts are checked: against the workspace files, with no `<Cite>`.
- `docs/superpowers/specs/2026-11-15-agentic-qa-group-design.md` is the Agentic QA group (parts 25–34): the pages, the shape, the writing rules, and how the pages were written and checked.
- `docs/superpowers/research/` holds the research notes and the fact-check reports of each page.
- `docs/superpowers/specs/2026-11-07-declutter-design.md` is the declutter pass: the page matrix, the numbers before and after, the rules, and what was left alone.
- `docs/superpowers/specs/2026-11-04-linux-command-sheets-design.md` is the design of the Linux command sheets. `docs/superpowers/research/linux-sheets.factcheck.md` is the author's check, and `docs/superpowers/research/linux-sheets-<stage>.factcheck.md` is the independent check of each stage.

Tests never import a `.tsx` file or an `@/` path: CI runs plain `node --test`, which cannot load them. Keep logic in `lib/`. Check with Node 24 locally: `npx -y node@24 --test "tests/**/*.test.ts"`.
