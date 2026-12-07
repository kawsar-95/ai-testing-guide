import { FUNDAMENTALS_ROUTES } from "./fundamentals/chapters.ts";
import { LINUX_ROUTES } from "./linux/stages.ts";
import { GROUP_ROUTES, PAGES } from "./nav.ts";
import { FLAT_MODULES } from "./modules/registry.ts";
import { CONTENTS_ROUTES } from "./contents.ts";
import { DASHBOARD_ROUTES } from "./dashboard.ts";
import { INTERVIEW_ROUTES } from "./interview.ts";
import { ROADMAP_ROUTES } from "./ai-roadmap/roadmaps.ts";
import { ULTRALEARNING_ROUTES } from "./ultralearning/ui.ts";

/** The paths of the sitemap: the home page, the contents page, the dashboard, the interview page, the tutorial group pages, all the tutorial pages, the Linux pages, the Fundamentals pages, the System Design pages, the Architecture pages, the AI roadmap pages, and the Ultralearning page. */
export function sitemapPaths(): string[] {
  return ["/", ...CONTENTS_ROUTES, ...DASHBOARD_ROUTES, ...INTERVIEW_ROUTES, ...GROUP_ROUTES, ...PAGES.map((page) => page.href), ...LINUX_ROUTES, ...FUNDAMENTALS_ROUTES, ...FLAT_MODULES.flatMap((m) => m.routes), ...ROADMAP_ROUTES, ...ULTRALEARNING_ROUTES];
}
