import type { Metadata } from "next";
import { UltralearningPage } from "@/components/pages/UltralearningPage";
import { CONTENT_PAGES } from "@/lib/reading-state";
import { getReadingMinutes } from "@/lib/reading-time";
import { resolveCoreTopic, type ResolvedCoreTopic } from "@/lib/ultralearning/core";
import { TOPICS } from "@/lib/ultralearning/topics";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";

export const metadata: Metadata = {
  title: ULTRALEARNING_UI.siteTitle,
  description: ULTRALEARNING_UI.description,
};

/** The page-level 80/20 of each essential topic, with the reading minutes of each page. Runs at build time. */
function resolveAllCore(): Record<string, ResolvedCoreTopic> {
  const essential = new Set<string>(TOPICS.filter((t) => t.tier <= 2).map((t) => t.id));
  const minutes: Record<string, number> = {};
  for (const page of CONTENT_PAGES) if (essential.has(page.dir)) minutes[page.href] = getReadingMinutes(page.dir, page.slug);
  const out: Record<string, ResolvedCoreTopic> = {};
  for (const topic of TOPICS) {
    const resolved = resolveCoreTopic(topic.id, CONTENT_PAGES, minutes);
    if (resolved) out[topic.id] = resolved;
  }
  return out;
}

export default function Page() {
  return <UltralearningPage core={resolveAllCore()} />;
}
