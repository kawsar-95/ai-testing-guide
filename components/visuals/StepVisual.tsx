"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import type { VisualDef } from "@/lib/visuals/defs";

import type { Chip } from "@/lib/visuals/chips";
import { ChipGlyph, Icon } from "./icons";
import { IsoNodes } from "./iso";

export type { Chip };

/**
 * The picture of a visual: it gets the current step and draws only what that step shows.
 * `onLive` tells the shell the value of the stage's own control (a slider or a toggle) so the
 * chips can follow it. Call it from the event handler, with the same value the stage keeps.
 */
export type StageProps = { step: number; reduced: boolean; onLive: (value: unknown) => void };

const STEP_MS = 4500;

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True if the reader asked for reduced motion. The server and the first render say true: no autoplay. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

/**
 * The shell of an animated lesson: a title, a row of live numbers, one stage, a caption, and a
 * stepper. The topic gives the stage and the numbers; the text comes from lib/visuals/defs.ts.
 * It shows English or Bangla through <T>, so the text is right before hydration.
 *
 * - Back and Next move one step. The dots jump to a step. Play advances by itself and stops at the
 *   last step. With reduced motion, Play is off and the stage does not animate.
 * - The caption is a live region, so a screen reader hears each new step.
 */
/** The widest the card grows past the article column, in px. */
const MAX_WIDTH = 1100;

/**
 * How far the card may grow past each side of the article column. The article is 720px wide in
 * a grid with a list on the left and "On this page" on the right; the card may use the gaps
 * but must not run under the lists. With no such grid (a narrow screen) the answer is 0.
 */
function useBleed(wrap: React.RefObject<HTMLDivElement | null>): number {
  const [bleed, setBleed] = useState(0);
  useLayoutEffect(() => {
    const el = wrap.current;
    const grid = el?.closest<HTMLElement>(".chapter-cols");
    if (!el || !grid) return;
    const measure = () => {
      const style = getComputedStyle(grid);
      const tracks = style.gridTemplateColumns.split(" ").map(parseFloat).filter((n) => !Number.isNaN(n));
      const gap = parseFloat(style.columnGap) || 0;
      // Only the three-column layout (list, article, "On this page") has room on both sides. With
      // two columns the card would run under the list on the left and past the page on the right.
      if (tracks.length < 3) return setBleed(0);
      const track = tracks[1];
      const room = Math.min(track + 2 * gap - 32, MAX_WIDTH);
      setBleed(Math.max(0, Math.floor((room - el.getBoundingClientRect().width) / 2)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [wrap]);
  return bleed;
}

export function StepVisual({
  def,
  chips,
  stage,
}: {
  def: VisualDef;
  chips: (step: number, live: unknown) => readonly Chip[];
  stage: (props: StageProps) => ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState<unknown>(undefined);
  const [expanded, setExpanded] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const bleed = useBleed(wrap);
  const reduced = useReducedMotion();
  const last = def.steps.length - 1;
  const current = def.steps[step];
  const label = useBn(`${def.title.en}: step ${step + 1} of ${def.steps.length}. ${current.title.en}`, `${def.title.bn}: ধাপ ${step + 1} / ${def.steps.length}। ${current.title.bn}`);
  const labels = {
    live: useBn("Live numbers", "লাইভ সংখ্যা"),
    steps: useBn("Steps", "ধাপ"),
    explain: useBn("Step explanation", "ধাপের ব্যাখ্যা"),
    expand: useBn("Expand", "বড় করুন"),
    collapse: useBn("Close", "বন্ধ করুন"),
  };

  useEffect(() => {
    if (!playing || reduced) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, step, last]);

  /** Expanded: the page behind does not scroll, and Esc closes the card. */
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: globalThis.KeyboardEvent) => event.key === "Escape" && setExpanded(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const go = (next: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(next, last)));
  };
  const replay = () => {
    setStep(0);
    setPlaying(!reduced);
  };
  const togglePlay = () => (step === last ? replay() : setPlaying((p) => !p));

  /** Arrow keys step, R replays, Space plays or pauses. Active while focus is inside the card. */
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const tag = (event.target as HTMLElement).tagName;
    if (event.key === "ArrowRight") go(step + 1);
    else if (event.key === "ArrowLeft") go(step - 1);
    else if (event.key === "r" || event.key === "R") replay();
    else if (event.key === " " && tag !== "BUTTON" && tag !== "INPUT") togglePlay();
    else return;
    event.preventDefault();
  };
  const previous = step > 0 ? chips(step - 1, live) : [];
  const nextTitle = step < last ? def.steps[step + 1].title : null;
  const changed = current.changed ?? [];

  return (
    <div ref={wrap} className="dts-wrap">
      {expanded ? <div className="dts-backdrop" onClick={() => setExpanded(false)} aria-hidden="true" /> : null}
      <section
        className={`dts${expanded ? " dts--focus" : ""}`}
        style={expanded || bleed === 0 ? undefined : { marginInline: -bleed }}
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <header className="dts-head">
          <div className="dts-head__text">
            {/* The card sits under the page h1, so its title is an h2 and the step title below is an h3.
                An h3 here skipped heading level 2 (WCAG 1.3.1, QA-006). The article's own h2 sections
                are direct children of <article>, so the section reader does not take this one. */}
            <h2 className="dts-title">
              <T en={def.title.en} bn={def.title.bn} />
            </h2>
            <p className="dts-promise">
              <T en={def.promise.en} bn={def.promise.bn} />
            </p>
          </div>
          <div className="dts-badges">
            <span className="dts-badge dts-badge--orange">
              <Icon name="clock" />
              <T en={`${def.minutes} min`} bn={`${def.minutes} মিনিট`} />
            </span>
            <span className="dts-badge dts-badge--violet">
              <Icon name="steps" />
              <T en={`${def.steps.length} steps`} bn={`${def.steps.length}টি ধাপ`} />
            </span>
          </div>
        </header>

        <div className="dts-frame">
          <div className="dts-panel dts-main">
            <div className="dts-toolbar">
              <ul className="dts-chips" aria-label={labels.live}>
                {chips(step, live).map((chip) => {
                  const before = previous.find((c) => c.label.en === chip.label.en);
                  const hot = step > 0 && before?.value !== chip.value;
                  return (
                    <li key={chip.label.en} className={`dts-chip${hot ? " dts-chip--hot" : ""}`}>
                      <span className="dts-chip__label">
                        <ChipGlyph icon={chip.icon} />
                        <T en={chip.label.en} bn={chip.label.bn} />
                      </span>
                      <strong className="dts-chip__value">{chip.value}</strong>
                    </li>
                  );
                })}
              </ul>
              <div className="dts-actions">
                <button type="button" className="dts-btn" onClick={replay}>
                  <Icon name="replay" />
                  <T en="Replay" bn="আবার দেখুন" />
                </button>
                <button type="button" className="dts-btn" onClick={togglePlay} disabled={reduced} aria-pressed={playing}>
                  <Icon name={playing ? "pause" : "play"} />
                  {playing ? <T en="Pause" bn="থামান" /> : <T en="Play" bn="চালান" />}
                </button>
                <button type="button" className="dts-btn dts-btn--icon" onClick={() => setExpanded((e) => !e)} aria-pressed={expanded} aria-label={expanded ? labels.collapse : labels.expand} title={expanded ? labels.collapse : labels.expand}>
                  <Icon name={expanded ? "collapse" : "expand"} />
                </button>
              </div>
            </div>

            <div className="dts-canvas"><IsoNodes>{stage({ step, reduced, onLive: setLive })}</IsoNodes></div>
            <p className="dts-legend" aria-hidden="true">
              <span>
                <i style={{ background: "#f3b47f" }} />
                <T en="request" bn="অনুরোধ" />
              </span>
              <span>
                <i style={{ background: "#9fd28f" }} />
                <T en="response" bn="উত্তর" />
              </span>
            </p>
          </div>

          <div className={`dts-aside${def.learn ? "" : " dts-aside--solo"}`}>
            <aside className="dts-panel dts-side" aria-label={labels.explain} aria-live="polite">
              <div className="dts-side__top">
                <p className="dts-side__kicker">
                  <T en={`Step ${step + 1} / ${def.steps.length}`} bn={`ধাপ ${step + 1} / ${def.steps.length}`} />
                </p>
                {step === last ? (
                  <span className="dts-badge dts-badge--green">
                    <T en="Done" bn="শেষ" />
                  </span>
                ) : null}
              </div>
              <h3 className="dts-side__title">
                <T en={current.title.en} bn={current.title.bn} />
              </h3>
              <p className="dts-side__body">
                <T en={current.body.en} bn={current.body.bn} />
              </p>
              {changed.length > 0 ? (
                <div className="dts-changed">
                  <p className="dts-side__kicker">
                    <T en="What changed" bn="কী বদলাল" />
                  </p>
                  <ul>
                    {changed.map((item) => (
                      <li key={item.text.en} className="dts-hop">
                        <span className={`dts-changed__mark dts-changed__mark--${item.kind}`}>
                          <Icon name={item.kind === "add" ? "plus" : "change"} />
                        </span>
                        <span>
                          <T en={item.text.en} bn={item.text.bn} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {step === last ? (
                <div className="dts-idea">
                  <p className="dts-idea__label">
                    <T en="Key idea" bn="মূল কথা" />
                  </p>
                  <p className="dts-idea__text">
                    <T en={def.recap.en} bn={def.recap.bn} />
                  </p>
                </div>
              ) : null}
              <div className="dts-nav">
                <button type="button" className="dts-btn" onClick={() => go(step - 1)} disabled={step === 0}>
                  <Icon name="back" />
                  <T en="Back" bn="পেছনে" />
                </button>
                {nextTitle ? (
                  <button type="button" className="dts-btn dts-btn--primary" onClick={() => go(step + 1)}>
                    <span>
                      <T en="Next: " bn="পরের: " />
                      <T en={nextTitle.en} bn={nextTitle.bn} />
                    </span>
                    <Icon name="next" />
                  </button>
                ) : (
                  <button type="button" className="dts-btn dts-btn--primary" onClick={replay}>
                    <span>
                      <T en="Replay" bn="আবার দেখুন" />
                    </span>
                    <Icon name="replay" />
                  </button>
                )}
              </div>
            </aside>

            {def.learn ? (
              <div className="dts-panel dts-learn">
                <p className="dts-side__kicker">
                  <T en="You’ll learn" bn="আপনি শিখবেন" />
                </p>
                <ul>
                  {def.learn.map((item) => {
                    const done = step >= item.step;
                    return (
                      <li key={item.text.en} data-done={done ? "true" : undefined}>
                        <span className="dts-learn__box" aria-hidden="true">
                          {done ? <Icon name="tick" /> : null}
                        </span>
                        <span>
                          <T en={item.text.en} bn={item.text.bn} />
                        </span>
                        <span className="sr-only">{done ? "✓" : ""}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <nav className="dts-panel dts-steps" aria-label={labels.steps}>
          <p className="dts-steps__head">
            <span>
              <T en="In this lesson" bn="এই পাঠে" />
            </span>
            <span>
              <T en={`Step ${step + 1} of ${def.steps.length}`} bn={`ধাপ ${step + 1} / ${def.steps.length}`} />
            </span>
          </p>
          <ol className="dts-steps__list">
            {def.steps.map((item, i) => (
              <li key={item.title.en} className="dts-steps__item" data-done={i <= step && i > 0 ? "true" : undefined} aria-current={i === step ? "step" : undefined}>
                <button
                  type="button"
                  className="dts-dot"
                  onClick={() => go(i)}
                  aria-label={`${i + 1}. ${item.title.en}`}
                  aria-current={i === step ? "step" : undefined}
                  data-done={i < step ? "true" : undefined}
                >
                  {i + 1}
                </button>
                <span className="dts-steps__label">
                  <T en={item.title.en} bn={item.title.bn} />
                </span>
              </li>
            ))}
          </ol>
        </nav>
      </section>
    </div>
  );
}
