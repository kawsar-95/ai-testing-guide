"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { reveal } from "@/components/motion/reveal";
import { ProgressBar } from "@/components/prep/ProgressBar";
import { useMastery } from "@/components/ultralearning/useMastery";
import { CorePages } from "@/components/ultralearning/CorePages";
import { GuideSection } from "@/components/ultralearning/GuideSection";
import { QuizCard } from "@/components/ultralearning/QuizCard";
import { ULTRALEARNING_UI_BN } from "@/lib/bn/ultralearning";
import {
  dueForReview,
  isMastered,
  masteryDistribution,
  tierCompletionPercent,
  weakAreas,
} from "@/lib/ultralearning/mastery";
import type { ResolvedCoreTopic } from "@/lib/ultralearning/core";
import { getQuiz } from "@/lib/ultralearning/quizzes";
import { recommendNext, topicPriority } from "@/lib/ultralearning/priority";
import { TIER_LABELS, TOPICS, type Tier, type TopicId, type UltralearningTopic, topicsByTier } from "@/lib/ultralearning/topics";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";

const LABEL = "font-mono text-[12px] font-medium tracking-normal";
const H1 = "mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.025em] text-balance text-text";
const LEDE = "mt-4 max-w-2xl text-[17px] leading-relaxed text-pretty text-text-dim sm:text-lg sm:leading-relaxed";
const TIERS: readonly Tier[] = [1, 2, 3, 4];

type SortKey = "tier" | "priority" | "effort" | "efficiency";
const SORTERS: Record<SortKey, (a: UltralearningTopic, b: UltralearningTopic) => number> = {
  tier: () => 0,
  priority: (a, b) => topicPriority(b, TOPICS).score - topicPriority(a, TOPICS).score,
  effort: (a, b) => a.effortHours - b.effortHours,
  efficiency: (a, b) => topicPriority(b, TOPICS).learningEfficiency - topicPriority(a, TOPICS).learningEfficiency,
};

const dateLabel = (iso: string) => new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

/** /ultralearning/: the 80/20 tier roadmap, per-topic quizzes, spaced-repetition review, and weak-area analytics. */
/** `core` is the page-level 80/20 of each essential topic. The route page resolves it at build time (it reads the MDX files for the reading minutes). */
export function UltralearningPage({ core = {} }: { core?: Readonly<Record<string, ResolvedCoreTopic>> }) {
  const ui = ULTRALEARNING_UI;
  const bn = ULTRALEARNING_UI_BN;
  const { state, submitQuiz } = useMastery();
  const [sortBy, setSortBy] = useState<SortKey>("tier");
  const now = new Date();
  const due = dueForReview(state, now);
  const weak = weakAreas(state, now);
  const allIds = TOPICS.map((t) => t.id);
  const dist = masteryDistribution(state, allIds);
  const masteredIds = new Set<TopicId>(allIds.filter((id) => isMastered(state, id)));
  const startHere = recommendNext(TOPICS, masteredIds, 3);
  const essentialLabel = useBn(ui.essentialLabel, bn.essentialLabel);
  const optionalLabel = useBn(ui.optionalLabel, bn.optionalLabel);

  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <header className="max-w-3xl" {...reveal("up", 0)}>
        <p className={`${LABEL} text-text-faint`}>
          <T en={ui.eyebrow} bn={bn.eyebrow} />
        </p>
        <h1 className={H1}>
          <T en={ui.heading} bn={bn.heading} />
        </h1>
        <p className={LEDE}>
          <T en={ui.lede} bn={bn.lede} />
        </p>
      </header>

      {/* Start here: priority-ranked, prerequisites already met */}
      <section aria-labelledby="start-here-heading" className="mt-8" {...reveal("up", 1)}>
        <h2 id="start-here-heading" className={`${LABEL} text-text-dim`}>
          <T en={ui.startHere.heading} bn={bn.startHere.heading} />
        </h2>
        <p className="mt-1 text-[13px] text-text-faint">
          <T en={ui.startHere.hint} bn={bn.startHere.hint} />
        </p>
        {startHere.length === 0 ? (
          <p className="mt-3 text-[14px] text-text-dim">
            <T en={ui.startHere.empty} bn={bn.startHere.empty} />
          </p>
        ) : (
          <ol className="m-0 mt-3 list-none space-y-1 p-0" data-start-here>
            {startHere.map((topic) => {
              const score = Math.round(topicPriority(topic, TOPICS).score);
              return (
                <li key={topic.id} className="row-hover flex items-center justify-between border-b border-border py-2">
                  <a href={`#topic-${topic.id}`} className="text-[14px] text-text no-underline hover:text-accent">
                    {topic.title}
                  </a>
                  <span className="font-mono text-[12px] text-text-faint">
                    <T en={ui.startHere.reason(score)} bn={bn.startHere.reason(score)} />
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Learning analytics */}
      <section aria-labelledby="summary-heading" className="mt-10 border-t border-border-strong pt-5" {...reveal("up", 2)}>
        <h2 id="summary-heading" className={`${LABEL} text-text-dim`}>
          <T en={ui.summaryHeading} bn={bn.summaryHeading} />
        </h2>
        <p className="mt-2 font-mono text-[13px] text-text-dim" data-mastery-distribution>
          {ui.masteredLabel} {dist.mastered} · {ui.studyingLabel} {dist.studying} · {ui.notStartedLabel} {dist.notStarted} / {dist.total}
        </p>
        <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
          {TIERS.map((tier) => {
            const ids = topicsByTier(tier).map((t) => t.id);
            const pct = tierCompletionPercent(state, ids);
            return (
              <li key={tier} data-tier-completion={tier}>
                <p className="m-0 flex items-baseline justify-between text-[13px] text-text-dim">
                  <span>{TIER_LABELS[tier]}</span>
                  <span className="font-mono tabular-nums">{pct}%</span>
                </p>
                <ProgressBar value={pct} label={ui.tierCompletionLabel(tier, pct)} className="mt-1.5" />
              </li>
            );
          })}
        </ul>
      </section>

      {/* Due for review (spaced repetition) */}
      <section aria-labelledby="due-heading" className="mt-10 border-t border-border-strong pt-5" {...reveal("up", 3)}>
        <h2 id="due-heading" className={`${LABEL} flex items-baseline justify-between text-text-dim`}>
          <T en={ui.dueHeading} bn={bn.dueHeading} />
          {due.length > 0 && <span className="font-mono text-[12px] text-text-faint">{ui.dueCount(due.length)}</span>}
        </h2>
        {due.length === 0 ? (
          <p className="mt-3 text-[14px] text-text-dim">
            <T en={ui.dueEmpty} bn={bn.dueEmpty} />
          </p>
        ) : (
          <ul className="m-0 mt-3 list-none space-y-1 p-0" data-due-list>
            {due.map((id) => {
              const topic = TOPICS.find((t) => t.id === id)!;
              return (
                <li key={id} className="row-hover flex items-center justify-between border-b border-border py-2">
                  <a href={`#topic-${id}`} className="text-[14px] text-text no-underline hover:text-accent">
                    {topic.title}
                  </a>
                  <a href={`#topic-${id}`} className="font-mono text-[12px] text-accent underline underline-offset-2">
                    {ui.reviewNow}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Weak areas */}
      <section aria-labelledby="weak-heading" className="mt-10 border-t border-border-strong pt-5" {...reveal("up", 4)}>
        <h2 id="weak-heading" className={`${LABEL} text-text-dim`}>
          <T en={ui.weakHeading} bn={bn.weakHeading} />
        </h2>
        {weak.length === 0 ? (
          <p className="mt-3 text-[14px] text-text-dim">
            <T en={ui.weakEmpty} bn={bn.weakEmpty} />
          </p>
        ) : (
          <ul className="m-0 mt-3 list-none space-y-1 p-0" data-weak-list>
            {weak.map((w) => {
              const topic = TOPICS.find((t) => t.id === w.id)!;
              const reasonLabel =
                w.reason === "low-score" ? ui.weakReasonLowScore : w.reason === "overdue" ? ui.weakReasonOverdue : ui.weakReasonStuck;
              return (
                <li key={w.id} className="row-hover border-b border-border py-2">
                  <a href={`#topic-${w.id}`} className="text-[14px] text-text no-underline hover:text-accent">
                    {topic.title}
                  </a>
                  <span className="ml-2 font-mono text-[12px] text-text-faint">{reasonLabel} — {w.detail}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Sort control: reorders topics within each tier; tier grouping itself never changes */}
      <div className="mt-10 flex items-center gap-2 border-t border-border-strong pt-5">
        <label htmlFor="ultralearning-sort" className="font-mono text-[12px] text-text-faint">
          <T en={ui.sort.label} bn={bn.sort.label} />
        </label>
        <select
          id="ultralearning-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          className="rounded border border-border-strong bg-surface px-2 py-1 font-mono text-[12px] text-text"
          data-sort-control
        >
          <option value="tier">{useBn(ui.sort.tier, bn.sort.tier)}</option>
          <option value="priority">{useBn(ui.sort.priority, bn.sort.priority)}</option>
          <option value="effort">{useBn(ui.sort.effort, bn.sort.effort)}</option>
          <option value="efficiency">{useBn(ui.sort.efficiency, bn.sort.efficiency)}</option>
        </select>
      </div>

      {/* The 4 tiers */}
      {TIERS.map((tier) => (
        <section key={tier} aria-labelledby={`tier-${tier}-heading`} className="mt-12">
          <h2 id={`tier-${tier}-heading`} className={`${LABEL} border-b border-border-strong pb-3 text-text-dim`}>
            {TIER_LABELS[tier]}
          </h2>
          <ul className="m-0 mt-2 list-none p-0">
            {[...topicsByTier(tier)].sort(SORTERS[sortBy]).map((topic, i) => {
              const m = state[topic.id];
              const mastered = isMastered(state, topic.id);
              const hasQuiz = Boolean(getQuiz(topic.id));
              const pr = topicPriority(topic, TOPICS);
              return (
                <li key={topic.id} id={`topic-${topic.id}`} className="border-b border-border py-5" {...reveal("up", i)} data-topic={topic.id} data-mastered={mastered}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="m-0 font-display text-xl font-medium leading-snug text-text">{topic.title}</h3>
                    <span className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                      {topic.essential ? essentialLabel : optionalLabel} · {ui.effortLabel(topic.effortHours)}
                    </span>
                  </div>

                  <p className="mt-2 text-[14px] leading-relaxed text-text-dim">
                    <strong className="text-text">{ui.whyHeading}: </strong>
                    {topic.why}
                  </p>

                  <div className="mt-2 text-[13px] leading-relaxed text-text-dim" data-priority={topic.id}>
                    <p className="m-0">
                      <strong className="text-text"><T en={ui.priority.scoreLabel(Math.round(pr.score))} bn={bn.priority.scoreLabel(Math.round(pr.score))} /></strong>
                      {" · "}
                      <T en={ui.priority.efficiencyLabel(pr.learningEfficiency.toFixed(1))} bn={bn.priority.efficiencyLabel(pr.learningEfficiency.toFixed(1))} />
                      {" · "}
                      <T en={ui.priority.difficultyLabel(topic.priority.difficulty)} bn={bn.priority.difficultyLabel(topic.priority.difficulty)} />
                    </p>
                    <details className="mt-1">
                      <summary className="cursor-pointer text-text-faint"><T en={ui.priority.tableSummary} bn={bn.priority.tableSummary} /></summary>
                      <table className="mt-2 w-full border-collapse text-left text-[12px]">
                        <thead>
                          <tr className="text-text-faint">
                            <th className="py-1 pr-3 font-normal"><T en={ui.priority.factorHeading} bn={bn.priority.factorHeading} /></th>
                            <th className="py-1 pr-3 font-normal"><T en={ui.priority.ratingHeading} bn={bn.priority.ratingHeading} /></th>
                            <th className="py-1 pr-3 font-normal"><T en={ui.priority.weightHeading} bn={bn.priority.weightHeading} /></th>
                            <th className="py-1 font-normal"><T en={ui.priority.pointsHeading} bn={bn.priority.pointsHeading} /></th>
                          </tr>
                        </thead>
                        <tbody>
                          {pr.breakdown.map((b) => (
                            <tr key={b.factor} className="border-t border-border">
                              <td className="py-1 pr-3"><T en={ui.priority.factors[b.factor]} bn={bn.priority.factors[b.factor]} /></td>
                              <td className="py-1 pr-3">{b.rating}</td>
                              <td className="py-1 pr-3">{Math.round(b.weight * 100)}%</td>
                              <td className="py-1">{b.points.toFixed(1)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <ul className="m-0 mt-2 list-disc pl-4">
                        <li>{topic.priority.rationale.relevance}</li>
                        <li>{topic.priority.rationale.frequency}</li>
                        <li>{topic.priority.rationale.impact}</li>
                        <li>{topic.priority.rationale.difficulty}</li>
                      </ul>
                      <p className="mt-2 mb-0 text-text-faint"><T en={ui.priority.dependencyNote} bn={bn.priority.dependencyNote} /></p>
                      <p className="mt-1 mb-0 text-text-faint"><T en={ui.priority.effortNote} bn={bn.priority.effortNote} /></p>
                    </details>
                    {topic.tierNote && (
                      <p className="mt-1 mb-0">
                        <strong className="text-text"><T en={ui.priority.tierNoteHeading} bn={bn.priority.tierNoteHeading} />: </strong>
                        {topic.tierNote}
                      </p>
                    )}
                  </div>

                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="m-0 font-mono text-[11px] uppercase tracking-wide text-text-faint">{ui.understandHeading}</p>
                      <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
                        {topic.understand.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="m-0 font-mono text-[11px] uppercase tracking-wide text-text-faint">{ui.doHeading}</p>
                      <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
                        {topic.doAction.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  </div>

                  <p className="mt-2 text-[13px] text-text-faint">
                    {ui.prereqLabel}: {topic.prerequisites.length === 0 ? ui.prereqNone : topic.prerequisites.map((id) => TOPICS.find((t) => t.id === id)?.title ?? id).join(", ")}
                  </p>

                  <p className="mt-2 text-[13px] leading-relaxed text-text-dim">
                    <strong className="text-text"><T en={ui.selfCheckLabel} bn={bn.selfCheckLabel} /> </strong>
                    <span className="text-text-faint">(<T en={ui.selfCheckCaveat} bn={bn.selfCheckCaveat} />): </span>
                    {topic.exercise}
                  </p>
                  {hasQuiz && (
                    <p className="mt-1 text-[13px] leading-relaxed text-text-dim">
                      <strong className="text-text"><T en={ui.appChecksLabel} bn={bn.appChecksLabel} />: </strong>
                      {topic.masteryCriteria}
                    </p>
                  )}
                  {core[topic.id] && <CorePages topicId={topic.id} core={core[topic.id]} />}
                  <GuideSection topicId={topic.id} />
                  {topic.overlaps && (
                    <p className="mt-1 text-[13px] leading-relaxed text-text-faint">
                      <strong>{ui.overlapHeading}: </strong>
                      {topic.overlaps.with.map((id) => TOPICS.find((t) => t.id === id)?.title ?? id).join(", ")} — {topic.overlaps.note}
                    </p>
                  )}

                  {hasQuiz && (
                    <>
                      <QuizCard topicId={topic.id} mastery={m} onSubmit={(score) => submitQuiz(topic.id, score)} />
                      {mastered && m?.nextReviewAt && (
                        <p className="mt-2 font-mono text-[12px] text-text-faint">{ui.quizNextReview(dateLabel(m.nextReviewAt))}</p>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

    </div>
  );
}
