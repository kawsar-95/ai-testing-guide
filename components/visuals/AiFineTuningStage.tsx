"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BASELINE_PCT, EXAMPLES, HOLDOUT, REPORTS, decided, examplesVisible, holdoutSetApart, rightOf, scored, trained, tunedPct, verdict } from "@/lib/visuals/ai-fine-tuning";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BASE = { x: 140, y: 190, w: 52 };
const TRAIN = { x: 400, y: 90, w: 52 };
const HOLD = { x: 680, y: 190, w: 52 };
const TUNED = { x: 400, y: 380, w: 52 };
const BAR = { x: 520, w: 240, h: 24 };

/** Anchor on the edge of an object, towards another point. */
function edge(c: { x: number; y: number }, toward: readonly [number, number], r = 62): readonly [number, number] {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c.x + (dx / len) * r) * 100) / 100, Math.round((c.y + (dy / len) * r) * 100) / 100];
}
const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** A score bar: a track, a fill and a label. */
function Bar({ y, pct, fill, en, bn }: { y: number; pct: number; fill: string; en: string; bn: string }) {
  return (
    <g>
      <rect x={BAR.x} y={y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
      <rect x={BAR.x} y={y} width={(BAR.w * pct) / 100} height={BAR.h} rx={6} fill={fill} stroke="#46413b" strokeWidth={1.5} />
      <text x={BAR.x + 8} y={y + 16} fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** Prompt baseline, 50 examples, a holdout and a score, with a switch for a leaked holdout. */
export function AiFineTuningStage({ step, reduced, onLive }: StageProps) {
  const [apart, setApart] = useState(true);
  const hasExamples = examplesVisible(step);
  const hasHoldout = holdoutSetApart(step);
  const isTuned = trained(step);
  const isScored = scored(step);
  const isDecided = decided(step);
  const tuned = tunedPct(apart);
  const ok = verdict(apart) === "ship";

  const label = useBn("Fine-tuning: prompt baseline, training examples, holdout and tuned score", "Fine-tuning: প্রম্পট বেসলাইন, ট্রেনিং উদাহরণ, holdout আর টিউনড স্কোর");
  const group = useBn("Holdout", "হোল্ডআউট");
  const apartText = useBn("Holdout kept apart", "holdout আলাদা");
  const leakText = useBn("Holdout leaked", "holdout লিক");

  const evalA = edge(BASE, [HOLD.x, HOLD.y]);
  const evalB = edge(HOLD, [BASE.x, BASE.y]);
  const leakA = edge(TRAIN, [HOLD.x, HOLD.y]);
  const leakB = edge(HOLD, [TRAIN.x, TRAIN.y]);
  const trainA = edge(TRAIN, [TUNED.x, TUNED.y], 74);
  const trainB = edge(TUNED, [TRAIN.x, TRAIN.y], 74);
  const baseA = edge(BASE, [TUNED.x, TUNED.y]);
  const baseB = edge(TUNED, [BASE.x, BASE.y]);
  const scoreA = edge(TUNED, [HOLD.x, HOLD.y]);
  const scoreB = edge(HOLD, [TUNED.x, TUNED.y]);
  const leakMid = mid(leakA, leakB);
  const baseMid = mid(baseA, baseB);
  const scoreMid = mid(scoreA, scoreB);
  const trainPath = linkPath(trainA, trainB, 0);
  const scorePath = linkPath(scoreA, scoreB);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={BASE.x} y={BASE.y + BASE.w * 0.75} w={BASE.w * 1.55} active={step <= 1} />
        <Tile x={TRAIN.x} y={TRAIN.y + TRAIN.w * 0.75} w={TRAIN.w * 1.55} active={step === 2 || step === 4} />
        <Tile x={HOLD.x} y={HOLD.y + HOLD.w * 0.75} w={HOLD.w * 1.55} active={step === 3 || step === 5} />
        <Tile x={TUNED.x} y={TUNED.y + TUNED.w * 0.75} w={TUNED.w * 1.55} active={step >= 4} />

        <Link id="ft-link-eval" from={evalA} to={evalB} state={step <= 1 ? "request" : "skipped"} bend={0} />
        {step <= 1 ? <Pill className="dts-hop" x={400} y={190} en={`${rightOf(BASELINE_PCT)} / ${REPORTS} right`} bn={`${rightOf(BASELINE_PCT)} / ${REPORTS} ঠিক`} tone="green" /> : null}
        {!reduced && step === 0 ? <Traveller path={linkPath(evalA, evalB, 0)} colour="#d0683a" /> : null}

        {hasHoldout ? <Link id="ft-link-leak" from={leakA} to={leakB} state={apart ? "skipped" : "request"} bend={0} /> : null}
        {hasHoldout ? <Pill className="dts-hop" x={leakMid[0]} y={leakMid[1]} en={apart ? "no overlap" : "leaked in"} bn={apart ? "মিল নেই" : "লিক হয়েছে"} tone={apart ? "green" : "paper"} /> : null}

        {isTuned ? <Link id="ft-link-train" from={trainA} to={trainB} state="request" bend={0} /> : null}
        {isTuned ? <Pill className="dts-hop" x={400} y={255} en="train" bn="ট্রেন" /> : null}
        {!reduced && step === 4 ? <Traveller path={trainPath} colour="#d0683a" /> : null}
        {isTuned ? <Link id="ft-link-base" from={baseA} to={baseB} state="idle" bend={0} /> : null}
        {isTuned ? <Pill className="dts-hop" x={baseMid[0] - 6} y={baseMid[1] + 18} en="start: base" bn="শুরু: বেস" /> : null}

        {isScored ? <Link id="ft-link-score" from={scoreA} to={scoreB} state="response" /> : null}
        {!reduced && step === 5 ? <Traveller path={scorePath} reverse={false} colour="#4f9a58" /> : null}
        {isScored && !isDecided ? <Pill className="dts-hop" x={scoreMid[0] + 8} y={scoreMid[1] - 14} en="same eval" bn="একই eval" /> : null}

        <IsoCube x={BASE.x} y={BASE.y} w={BASE.w} tone="yellow" icon="server" active={step <= 1} lines={[<SvgT key="a" en="Base model" bn="বেস মডেল" />]} />
        <Pill x={BASE.x} y={BASE.y - BASE.w * 1.155 - 18} en="Prompt" bn="প্রম্পট" tone="green" />
        <Pill className="dts-hop" x={BASE.x} y={BASE.y + 92} en={`${BASELINE_PCT}% right`} bn={`${BASELINE_PCT}% ঠিক`} tone="green" />
        {step >= 1 ? <Pill className="dts-hop" x={BASE.x} y={BASE.y + 126} en="API ↔ Data mixed" bn="API ↔ Data গোলমাল" /> : null}

        <IsoCube x={TRAIN.x} y={TRAIN.y} w={TRAIN.w} tone="green" icon="db" dim={!hasExamples} active={step === 2} lines={[<SvgT key="a" en="Examples" bn="উদাহরণ" />, <SvgT key="b" en={`${EXAMPLES}`} bn={`${EXAMPLES}`} />]} />

        <IsoCube x={HOLD.x} y={HOLD.y} w={HOLD.w} tone="blue" icon="globe" active={step === 3 || step === 5} lines={hasHoldout ? [<SvgT key="a" en="Holdout" bn="হোল্ডআউট" />, <SvgT key="b" en={`${HOLDOUT}`} bn={`${HOLDOUT}`} />] : [<SvgT key="a" en="Reports" bn="রিপোর্ট" />, <SvgT key="b" en={`${REPORTS}`} bn={`${REPORTS}`} />]} />
        {hasHoldout ? <Pill className="dts-hop" x={HOLD.x} y={HOLD.y + 92} en={apart ? "kept apart" : "in training!"} bn={apart ? "আলাদা রাখা" : "ট্রেনিংয়ে আছে!"} tone={apart ? "green" : "paper"} /> : null}

        <IsoCube x={TUNED.x} y={TUNED.y} w={TUNED.w} tone="violet" icon="level" dim={!isTuned} active={step >= 4} lines={[<SvgT key="a" en="Tuned model" bn="টিউনড মডেল" />, <SvgT key="b" en="ft:" bn="ft:" />]} />

        {/* The score gauge: the prompt bar always, the tuned bar from the compare step. */}
        <Bar y={392} pct={BASELINE_PCT} fill="#e0b040" en={`prompt ${BASELINE_PCT}%`} bn={`প্রম্পট ${BASELINE_PCT}%`} />
        {isScored ? <Bar y={428} pct={tuned} fill={apart ? "#4f9a58" : "#d0683a"} en={apart ? `tuned ${tuned}%` : `tuned ${tuned}% · leaked`} bn={apart ? `টিউনড ${tuned}%` : `টিউনড ${tuned}% · লিক`} /> : null}
        {isDecided ? <Pill className="dts-hop" x={640} y={362} en={ok ? "ship: beats prompt" : "not a real test"} bn={ok ? "চালু: প্রম্পটকে হারায়" : "আসল পরীক্ষা নয়"} tone={ok ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={apart} aria-label={apartText} onClick={() => { setApart(true); onLive(true); }}>
          <T en="Holdout kept apart" bn="holdout আলাদা" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!apart} aria-label={leakText} onClick={() => { setApart(false); onLive(false); }}>
          <T en="Holdout leaked" bn="holdout লিক" />
        </button>
      </div>
    </div>
  );
}
