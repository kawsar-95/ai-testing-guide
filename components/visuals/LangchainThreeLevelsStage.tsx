"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUGGY_STEP, BUGS, RUN_NAMES, TRACE_RUNS, culpritRun, bugInjected, levelStatus, levelsBuilt, stepTestStatus, type BugKind, type Status } from "@/lib/visuals/langchain-three-levels";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Bi = { en: string; bn: string };

const COLS = [100, 300, 500, 700] as const;
const CUBE_Y = 120;
const CUBE_W = 50;
const STEP_BI: readonly { name: Bi; tone: Tone; icon: IconName }[] = [
  { name: { en: "Retriever", bn: "রিট্রিভার" }, tone: "blue", icon: "db" },
  { name: { en: "Prompt", bn: "প্রম্পট" }, tone: "yellow", icon: "steps" },
  { name: { en: "Model", bn: "মডেল" }, tone: "green", icon: "server" },
  { name: { en: "Parser", bn: "পার্সার" }, tone: "violet", icon: "change" },
];
const BAND_X = 40;
const BAND_W = 720;
const ROW_Y = { step: 212, chain: 266, app: 320 } as const;

const FILL: Record<Status, string> = { none: "#fffaf2", idle: "#fffaf2", pass: "#cfe3b2", fail: "#f3c3ae" };

/** A small result label: pass, fail or not run yet. */
function Badge({ x, y, en, bn, state, className }: { x: number; y: number; en: string; bn: string; state: Status; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className={className}>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={FILL[state]} stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

const RESULT: Record<Exclude<Status, "none">, Bi> = {
  pass: { en: "pass", bn: "পাস" },
  fail: { en: "fail", bn: "ফেল" },
  idle: { en: "not run", bn: "চালানো হয়নি" },
};

/** A wide flat band for one test level, with its result at the right end. */
function Band({ y, label, state, children }: { y: number; label: Bi; state: Status; children?: ReactNode }) {
  const result = state === "none" ? null : RESULT[state];
  return (
    <g className="dts-hop">
      <rect x={BAND_X + 2.5} y={y - 18 + 3} width={BAND_W} height="36" rx="10" fill="#1d1b18" opacity="0.2" />
      <rect x={BAND_X} y={y - 18} width={BAND_W} height="36" rx="10" fill={state === "fail" ? "#f9dccd" : state === "pass" ? "#eaf4d8" : "#fffaf2"} stroke="#46413b" strokeWidth="2" />
      <text x={BAND_X + 16} y={y + 4.5} fontSize="13" fontWeight="800" fill="#1d1b18">
        <SvgT en={label.en} bn={label.bn} />
      </text>
      {children}
      {result ? <Badge x={BAND_X + BAND_W - 70} y={y} en={result.en} bn={result.bn} state={state} /> : null}
    </g>
  );
}

const BUG_LABEL: Record<BugKind, Bi> = {
  step: { en: "Bug in a step", bn: "step-এ বাগ" },
  wiring: { en: "Bug in the wiring", bn: "wiring-এ বাগ" },
  app: { en: "Bug in the app call", bn: "অ্যাপ কলে বাগ" },
};

/** A chain of four steps, three test levels around it, and a trace; a switch puts the bug in a step, the wiring or the app call. */
export function LangchainThreeLevelsStage({ step, reduced, onLive }: StageProps) {
  const [bug, setBug] = useState<BugKind>("step");
  const built = levelsBuilt(step);
  const injected = bugInjected(step);
  const showTrace = step >= 6;
  const culprit = culpritRun(bug);
  const fake = step >= 2;
  const label = useBn("A chain of four steps with three levels of tests and a trace", "চারটা step-এর একটা chain, তিন স্তরের টেস্ট আর একটা ট্রেস");
  const group = useBn("Where the bug is", "বাগ কোথায়");
  const bugLabels = BUGS.map((b) => ({ b, text: BUG_LABEL[b] }));
  const bugNames = [useBn(BUG_LABEL.step.en, BUG_LABEL.step.bn), useBn(BUG_LABEL.wiring.en, BUG_LABEL.wiring.bn), useBn(BUG_LABEL.app.en, BUG_LABEL.app.bn)];

  const culpritCube = showTrace ? culprit : step === 5 && bug === "step" ? BUGGY_STEP : -1;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {COLS.map((x, i) => (
          <Tile key={`tile-${i}`} x={x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={step === 1 || i === culpritCube} />
        ))}
        {COLS.slice(1).map((x, k) => {
          const a: readonly [number, number] = [COLS[k] + CUBE_W + 6, CUBE_Y];
          const b: readonly [number, number] = [x - CUBE_W - 6, CUBE_Y];
          const broken = injected && bug === "wiring" && k === 1;
          return (
            <g key={`link-${k}`}>
              <Link id={`lc3-link-${k}`} from={a} to={b} state={broken ? "skipped" : "request"} bend={0} />
              {!reduced && !broken ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
            </g>
          );
        })}
        {STEP_BI.map((s, i) => (
          <IsoCube
            key={`cube-${i}`}
            x={COLS[i]}
            y={CUBE_Y}
            w={CUBE_W}
            tone={s.tone}
            icon={s.icon}
            active={i === culpritCube}
            lines={fake && i === 2 ? [<SvgT key="n" en={s.name.en} bn={s.name.bn} />, <SvgT key="f" en="fake" bn="ফেক" />] : [<SvgT key="n" en={s.name.en} bn={s.name.bn} />]}
          />
        ))}

        {fake ? <Pill className="dts-hop" x={COLS[2]} y={36} en="fixed answer" bn="নির্দিষ্ট উত্তর" tone="green" /> : null}
        {injected && bug === "step" ? <Badge className="dts-hop" x={COLS[BUGGY_STEP]} y={36} en="bug" bn="বাগ" state="fail" /> : null}
        {injected && bug === "wiring" ? <Badge className="dts-hop" x={(COLS[1] + COLS[2]) / 2} y={86} en="bug" bn="বাগ" state="fail" /> : null}

        {built >= 1
          ? STEP_BI.map((s, i) => {
              const st = stepTestStatus(i, step, bug);
              const r = st === "none" ? RESULT.idle : RESULT[st];
              return <Badge key={`st-${i}`} className="dts-hop" x={COLS[i]} y={ROW_Y.step} en={`step test: ${r.en}`} bn={`টেস্ট: ${r.bn}`} state={st} />;
            })
          : null}

        {built >= 2 ? <Band y={ROW_Y.chain} label={{ en: "Level 2 · chain test", bn: "স্তর 2 · চেইন টেস্ট" }} state={levelStatus(2, step, bug)} /> : null}
        {built >= 3 ? (
          <Band y={ROW_Y.app} label={{ en: "Level 3 · app test: support.answer()", bn: "স্তর 3 · অ্যাপ টেস্ট: support.answer()" }} state={levelStatus(3, step, bug)}>
            {injected && bug === "app" ? <Badge x={520} y={ROW_Y.app} en="args swapped" bn="আর্গুমেন্ট উল্টো" state="fail" /> : null}
          </Band>
        ) : null}

        {showTrace ? (
          <g className="dts-hop">
            <rect x={32.5} y={372 + 3} width={760} height="110" rx="12" fill="#1d1b18" opacity="0.2" />
            <rect x={30} y={372} width={760} height="110" rx="12" fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
            <text x={46} y={394} fontSize="13" fontWeight="800" fill="#1d1b18">
              <SvgT en={`LangSmith trace · ${TRACE_RUNS} runs`} bn={`LangSmith trace · ${TRACE_RUNS} রান`} />
            </text>
            <line x1={COLS[0]} y1={430} x2={COLS[3]} y2={430} stroke="#c6bbac" strokeWidth="2" strokeDasharray="5 6" />
            {RUN_NAMES.map((name, i) => (
              <Badge key={name} x={COLS[i]} y={430} en={name} bn={name} state={i < culprit ? "pass" : i === culprit ? "fail" : "idle"} />
            ))}
            <Badge x={COLS[culprit]} y={463} en="first bad run" bn="প্রথম ভুল রান" state="fail" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {bugLabels.map(({ b, text }, i) => (
          <button
            key={b}
            type="button"
            className="btn btn-outline"
            aria-pressed={bug === b}
            aria-label={bugNames[i]}
            onClick={() => {
              setBug(b);
              onLive(b);
            }}
          >
            <T en={text.en} bn={text.bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
