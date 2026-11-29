"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { AVG7, CALLS, CHECKS, COST_FACTOR, LOW_SCORES, SAMPLE, SHARE_DEFAULT, SHARE_MAX, SHARE_MIN, TODAY, candidateCalls, checksDone, clampShare, gateResult, liveOn, tooWide } from "@/lib/visuals/capstone-pipeline";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Spot = { x: number; y: number; w: number };

const PROMPTFOO: Spot = { x: 130, y: 140, w: 46 };
const PYTEST: Spot = { x: 130, y: 350, w: 46 };
const APP: Spot = { x: 400, y: 250, w: 56 };
const TRACE: Spot = { x: 680, y: 112, w: 42 };
const SCORE: Spot = { x: 680, y: 250, w: 42 };
const AB: Spot = { x: 680, y: 385, w: 42 };

const BAR = { x: 290, y: 398, w: 220, h: 20 };

const half = (s: Spot) => s.w * 1.155;

/** Where a link meets a cube: on its edge, towards the other end. */
function anchor(from: Spot, toward: Spot): Pt {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const r = Math.abs(ux) * (from.w + 8) + Math.abs(uy) * (half(from) + 8);
  return [Math.round((from.x + ux * r) * 100) / 100, Math.round((from.y + uy * r) * 100) / 100];
}

function mid(a: Pt, b: Pt): Pt {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

type Say = { en: string; bn: string };

/** The pre-merge gate on the left, the post-deploy half on the right, joined at the deployed app. */
export function CapstonePipelineStage({ step, reduced, onLive }: StageProps) {
  const [share, setShare] = useState(SHARE_DEFAULT);
  const on = liveOn(step);
  const done = checksDone(step);
  const result = gateResult(step);
  const calls = candidateCalls(share);
  const wide = tooWide(share);
  const baseShare = 100 - share;
  const candW = Math.round(((BAR.w * share) / 100) * 100) / 100;

  const label = useBn(
    `Pipeline: ${done} of ${CHECKS} gate checks done, post-deploy ${on.app ? "running" : "not started"}`,
    `পাইপলাইন: ${CHECKS}টার মধ্যে ${done}টা গেট চেক শেষ, post-deploy ${on.app ? "চলছে" : "শুরু হয়নি"}`,
  );
  const group = useBn("Candidate share", "candidate অংশ");
  const sliderLabel = useBn("Candidate traffic share in percent", "candidate ট্রাফিকের অংশ, শতাংশে");

  const gateOk = result === "pass";
  const pfNote: Say =
    step === 0 ? { en: "exit 100 = fail", bn: "exit 100 = ব্যর্থ" } : { en: "exit 0 · pass", bn: "exit 0 · পার" };
  const pyNote: Say =
    step >= 5 ? { en: "gate saw the eval set only", bn: "গেট শুধু eval সেট দেখেছে" } : done >= 2 ? { en: "exit 0 · pass", bn: "exit 0 · পার" } : { en: "non-zero = fail", bn: "non-zero = ব্যর্থ" };
  const traceNote: Say | null = on.cost
    ? { en: `cost ${TODAY} > ${COST_FACTOR}×${AVG7} · alert`, bn: `খরচ ${TODAY} > ${COST_FACTOR}×${AVG7} · অ্যালার্ট` }
    : on.trace
      ? { en: `${CALLS} calls traced`, bn: `${CALLS}টা কল ট্রেস` }
      : null;
  const scoreNote: Say | null = on.score ? { en: `${LOW_SCORES} of ${SAMPLE} score low`, bn: `${SAMPLE}-এর ${LOW_SCORES}টা কম` } : null;
  const abNote: Say | null = on.ab ? { en: `${calls} of ${CALLS} calls`, bn: `${CALLS}-এর ${calls}টা কল` } : null;

  // links
  const aPP = anchor(PROMPTFOO, PYTEST);
  const bPP = anchor(PYTEST, PROMPTFOO);
  const aMerge = anchor(PYTEST, APP);
  const bMerge = anchor(APP, PYTEST);
  const aTrace = anchor(APP, TRACE);
  const bTrace = anchor(TRACE, APP);
  const aScore = anchor(APP, SCORE);
  const bScore = anchor(SCORE, APP);
  const aAb = anchor(APP, AB);
  const bAb = anchor(AB, APP);

  const ppState = step === 1 ? "request" : done >= 2 ? "response" : "idle";
  const mergeState = step === 3 ? "request" : step > 3 ? "response" : "idle";
  const traceState = step === 4 || step === 6 ? "request" : step > 4 ? "response" : "idle";
  const scoreState = step === 5 ? "request" : step > 5 ? "response" : "idle";
  const abState = step === 7 ? "request" : "idle";

  const traceBelow = TRACE.y + half(TRACE) + 20;
  const scoreBelow = SCORE.y + half(SCORE) + 20;
  const abBelow = AB.y + half(AB) + 20;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        <text x={130} y={24} textAnchor="middle" fontSize="12" fontWeight="800" fill="#34302b">
          <SvgT en="PRE-MERGE · blocks the PR" bn="pre-merge · PR আটকায়" />
        </text>
        <text x={640} y={24} textAnchor="middle" fontSize="12" fontWeight="800" fill="#34302b">
          <SvgT en="POST-DEPLOY · watches" bn="post-deploy · নজর রাখে" />
        </text>

        <Tile x={PROMPTFOO.x} y={PROMPTFOO.y + PROMPTFOO.w * 0.75} w={PROMPTFOO.w * 1.55} active={step === 1 || step === 0} />
        <Tile x={PYTEST.x} y={PYTEST.y + PYTEST.w * 0.75} w={PYTEST.w * 1.55} active={step === 2 || step === 0} />
        <Tile x={APP.x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={on.app} />
        <Tile x={TRACE.x} y={TRACE.y + TRACE.w * 0.75} w={TRACE.w * 1.55} active={step === 4 || step === 6} />
        <Tile x={SCORE.x} y={SCORE.y + SCORE.w * 0.75} w={SCORE.w * 1.55} active={step === 5} />
        <Tile x={AB.x} y={AB.y + AB.w * 0.75} w={AB.w * 1.55} active={step === 7} />

        <Link id="cap-link-gate" from={aPP} to={bPP} state={ppState} bend={0} />
        <Link id="cap-link-merge" from={aMerge} to={bMerge} state={mergeState} bend={0} />
        <Link id="cap-link-trace" from={aTrace} to={bTrace} state={traceState} bend={0} />
        <Link id="cap-link-score" from={aScore} to={bScore} state={scoreState} bend={0} />
        <Link id="cap-link-ab" from={aAb} to={bAb} state={abState} bend={0} />
        {!reduced && step === 1 ? <Traveller path={linkPath(aPP, bPP, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(aMerge, bMerge, 0)} colour="#d0683a" /> : null}
        {!reduced && (step === 4 || step === 6) ? <Traveller path={linkPath(aTrace, bTrace, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 5 ? <Traveller path={linkPath(aScore, bScore, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 7 ? <Traveller path={linkPath(aAb, bAb, 0)} colour="#d0683a" /> : null}

        {gateOk ? <Pill className="dts-hop" x={mid(aPP, bPP)[0]} y={mid(aPP, bPP)[1]} en="gate: pass" bn="গেট: পার" tone="green" /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={mid(aMerge, bMerge)[0]} y={mid(aMerge, bMerge)[1]} en="merge" bn="মার্জ" tone="green" /> : null}
        {on.trace ? <Pill className="dts-hop" x={mid(aTrace, bTrace)[0]} y={mid(aTrace, bTrace)[1]} en="every call" bn="প্রতিটা কল" /> : null}
        {on.score ? <Pill className="dts-hop" x={mid(aScore, bScore)[0]} y={mid(aScore, bScore)[1]} en={`${SAMPLE} sampled`} bn={`${SAMPLE}টা নমুনা`} /> : null}
        {on.ab ? <Pill className="dts-hop" x={mid(aAb, bAb)[0]} y={mid(aAb, bAb)[1]} en={`${share}%`} bn={`${share}%`} tone={wide ? "paper" : "green"} /> : null}

        <IsoCube x={PROMPTFOO.x} y={PROMPTFOO.y} w={PROMPTFOO.w} tone="green" icon="tick" active={step <= 1} lines={[<SvgT key="a" en="Promptfoo" bn="Promptfoo" />, <SvgT key="b" en="eval" bn="ইভ্যাল" />]} />
        <Pill className="dts-hop" x={PROMPTFOO.x} y={PROMPTFOO.y - half(PROMPTFOO) - 20} en={pfNote.en} bn={pfNote.bn} tone={step >= 1 ? "green" : "paper"} />

        <IsoCube x={PYTEST.x} y={PYTEST.y} w={PYTEST.w} tone="green" icon="tick" active={step === 0 || step === 2} lines={[<SvgT key="a" en="pytest" bn="pytest" />, <SvgT key="b" en="tests" bn="টেস্ট" />]} />
        <Pill className="dts-hop" x={PYTEST.x} y={PYTEST.y + half(PYTEST) + 20} en={pyNote.en} bn={pyNote.bn} tone={done >= 2 && step < 5 ? "green" : "paper"} />

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="yellow" icon="server" dim={!on.app} active={on.app} lines={[<SvgT key="a" en="Deployed" bn="ডেপ্লয়ড" />, <SvgT key="b" en="app" bn="অ্যাপ" />]} />
        {on.app ? <Pill className="dts-hop" x={APP.x} y={APP.y + half(APP) + 24} en="live traffic" bn="লাইভ ট্রাফিক" /> : null}

        <IsoCube x={TRACE.x} y={TRACE.y} w={TRACE.w} tone={on.cost ? "yellow" : "blue"} icon="steps" dim={!on.trace} active={step === 4 || step === 6} lines={[<SvgT key="a" en="Langfuse" bn="Langfuse" />, <SvgT key="b" en="trace" bn="ট্রেস" />]} />
        {traceNote ? <Pill className="dts-hop" x={TRACE.x} y={traceBelow} en={traceNote.en} bn={traceNote.bn} tone={on.cost ? "paper" : "green"} /> : null}

        <IsoCube x={SCORE.x} y={SCORE.y} w={SCORE.w} tone={on.score ? "violet" : "blue"} icon="level" dim={!on.score} active={step === 5} lines={[<SvgT key="a" en="Phoenix" bn="Phoenix" />, <SvgT key="b" en="score" bn="স্কোর" />]} />
        {scoreNote ? <Pill className="dts-hop" x={SCORE.x} y={scoreBelow} en={scoreNote.en} bn={scoreNote.bn} /> : null}

        <IsoCube x={AB.x} y={AB.y} w={AB.w} tone="blue" icon="change" dim={!on.ab} active={step === 7} lines={[<SvgT key="a" en="A/B" bn="A/B" />, <SvgT key="b" en="split" bn="স্প্লিট" />]} />
        {abNote ? <Pill className="dts-hop" x={AB.x} y={abBelow} en={abNote.en} bn={abNote.bn} /> : null}

        {on.ab ? (
          <g>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={4} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
            {candW > 0 ? <rect x={BAR.x + BAR.w - candW} y={BAR.y} width={candW} height={BAR.h} rx={4} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} /> : null}
            <text x={BAR.x + 55} y={BAR.y + 40} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`baseline ${baseShare}%`} bn={`baseline ${baseShare}%`} />
            </text>
            <text x={BAR.x + BAR.w - 55} y={BAR.y + 40} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`candidate ${share}%`} bn={`candidate ${share}%`} />
            </text>
            {wide ? <Pill className="dts-hop" x={BAR.x + BAR.w / 2} y={BAR.y + 76} en="over 10% · start small" bn="১০%-এর বেশি · ছোট শুরু" /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="Candidate share" bn="candidate অংশ" /> · {share}%
          </span>
          <input
            type="range"
            min={SHARE_MIN}
            max={SHARE_MAX}
            step={1}
            value={share}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampShare(Number(e.target.value));
              setShare(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
