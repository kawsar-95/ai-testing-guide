import Link from "next/link";
import { T } from "@/components/i18n/T";
import { ULTRALEARNING_UI_BN } from "@/lib/bn/ultralearning";
import type { ResolvedCoreTopic, ResolvedCorePage } from "@/lib/ultralearning/core";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";

const STEP = "m-0 font-mono text-[11px] uppercase tracking-wide text-text-faint";

function PageRow({ page }: { page: ResolvedCorePage }) {
  const ui = ULTRALEARNING_UI.corePages;
  const bn = ULTRALEARNING_UI_BN.corePages;
  return (
    <li data-core-page={page.slug} data-core={page.core}>
      <Link href={page.href} className="text-accent underline underline-offset-2">
        {page.title}
      </Link>
      <span className="text-text-faint">
        {" · "}
        <T en={ui.minutes(page.minutes)} bn={bn.minutes(page.minutes)} />
      </span>
      {page.why && <span className="text-text-faint">{` — ${page.why}`}</span>}
    </li>
  );
}

/**
 * The page-level 80/20 of one essential topic: the pages to read first, and the pages to put off. Native
 * <details>, closed by default. Every page keeps its link, so nothing is hidden or deleted.
 */
export function CorePages({ topicId, core }: { topicId: string; core: ResolvedCoreTopic }) {
  const ui = ULTRALEARNING_UI.corePages;
  const bn = ULTRALEARNING_UI_BN.corePages;
  const summary = core.all
    ? { en: ui.allCore(core.totalPages, core.coreMinutes), bn: bn.allCore(core.totalPages, core.coreMinutes) }
    : { en: ui.someCore(core.core.length, core.totalPages, core.coreMinutes), bn: bn.someCore(core.core.length, core.totalPages, core.coreMinutes) };

  return (
    <details className="mt-3 rounded border border-border-strong px-3 py-2" data-core-pages={topicId}>
      <summary className="cursor-pointer font-mono text-[12px] font-medium text-accent">
        <T en={ui.summary} bn={bn.summary} />
        <span className="font-normal text-text-faint">
          {" · "}
          <T en={summary.en} bn={summary.bn} />
        </span>
      </summary>
      <p className="mt-2 text-[12px] text-text-faint">
        <T en={ui.hint} bn={bn.hint} />
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-text-dim">{core.rule}</p>

      <p className={`${STEP} mt-3`}>
        <T en={ui.coreHeading} bn={bn.coreHeading} />
      </p>
      <ol className="m-0 mt-1 list-decimal pl-5 text-[13px] leading-relaxed text-text-dim">
        {core.core.map((page) => (
          <PageRow key={page.slug} page={page} />
        ))}
      </ol>

      {core.other.length > 0 && (
        <details className="mt-3" data-core-other={topicId}>
          <summary className="cursor-pointer text-[13px] text-text-faint">
            <T en={ui.otherSummary(core.other.length, core.otherMinutes)} bn={bn.otherSummary(core.other.length, core.otherMinutes)} />
          </summary>
          {core.skipNote && <p className="mt-1 text-[13px] leading-relaxed text-text-dim">{core.skipNote}</p>}
          <p className="mt-1 text-[12px] text-text-faint">
            <T en={ui.otherHint} bn={bn.otherHint} />
          </p>
          <ul className="m-0 mt-1 list-disc pl-5 text-[13px] leading-relaxed text-text-dim">
            {core.other.map((page) => (
              <PageRow key={page.slug} page={page} />
            ))}
          </ul>
        </details>
      )}
    </details>
  );
}
