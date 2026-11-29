"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COST_LIMIT, COST_PER_CASE, FLAKY_CASE, THRESHOLD_DEFAULT, THRESHOLD_MAX, THRESHOLD_MIN, THRESHOLD_STEP, TOTAL_CASES, blockingTotal, casesAt, clampThreshold, gateExit, isolated, money, passRatePct, passedCount } from "@/lib/visuals/cicd-gate-threshold";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 190 };
const GATE = { x: 360, y: 170, w: 52 };
const MERGE = { x: 620, y: 130, w: 46 };
const SCHED = { x: 710, y: 275, w: 40 };

const CELL_W = 30;
const GAP = 4;
const X0 = (800 - (TOTAL_CASES * CELL_W + (TOTAL_CASES - 1) * GAP)) / 2;
const BAR = { x: 100, w: 600, y: 440, h: 22, from: 60 };
const barX = (pct: number): number => BAR.x + ((pct - BAR.from) / (100 - BAR.from)) * BAR.w;

/** The PR, the paths filter, the eval gate with a threshold on the pass rate, and the flaky case. */
export function CicdGateThresholdStage({ step, reduced, onLive }: StageProps) {
  const [threshold, setThreshold] = useState(THRESHOLD_DEFAULT);
  const cases = casesAt(step);
  const rate = passRatePct(step);
  const exitCode = gateExit(step, threshold);
  const blocked = exitCode !== 0;
  const decided = step >= 5;
  const split = isolated(step);
  const ran = step >= 2;

  const label = useBn(
    `CI gate: ${passedCount(step)} of ${blockingTotal(step)} cases pass, threshold ${threshold}%`,
    `CI গেট: ${blockingTotal(step)}টির মধ্যে ${passedCount(step)}টি কেস পাস, threshold ${threshold}%`,
  );
  const group = useBn("Threshold slider", "threshold স্লাইডার (slider)");
  const sliderLabel = useBn("Threshold in percent", "threshold শতাংশে");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [GATE.x - GATE.w - 12, GATE.y] as const;
  const a2 = [GATE.x + GATE.w + 10, GATE.y] as const;
  const b2 = [MERGE.x - MERGE.w - 10, MERGE.y + 6] as const;
  const a3 = [GATE.x + GATE.w * 0.7, GATE.y + 50] as const;
  const b3 = [SCHED.x - SCHED.w - 14, SCHED.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0.06);
  const path3 = linkPath(a3, b3, 0.1);
  const mid3: readonly [number, number] = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2 + 30];

  const tx = barX(threshold);
  const verdict = blocked ? { en: `exit ${exitCode} · blocked`, bn: `exit ${exitCode} · আটকানো` } : { en: `exit ${exitCode} · pass`, bn: `exit ${exitCode} · পাস` };
  const noTrans = reduced ? undefined : { transition: "fill 300ms ease, width 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1} />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={step >= 1 && step <= 5} />
        <Tile x={MERGE.x} y={MERGE.y + MERGE.w * 0.75} w={MERGE.w * 1.55} active={decided && !blocked} />
        <Tile x={SCHED.x} y={SCHED.y + SCHED.w * 0.75} w={SCHED.w * 1.55} active={split} />

        <Link id="cg-link-in" from={a1} to={b1} state={step >= 1 ? "request" : "idle"} bend={0} />
        <Link id="cg-link-merge" from={a2} to={b2} state={decided ? (blocked ? "skipped" : "response") : "idle"} bend={0.06} />
        <Link id="cg-link-sched" from={a3} to={b3} state={split ? "request" : "idle"} bend={0.1} />
        {!reduced && step === 1 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && decided && !blocked ? <Traveller path={path2} colour="#4f9a58" /> : null}
        {!reduced && split ? <Traveller path={path3} colour="#d0683a" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 36} en="paths filter" bn="পাথ ফিল্টার" tone="green" /> : null}
        {split ? <Pill className="dts-hop" x={mid3[0]} y={mid3[1]} en="moved" bn="সরানো" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="pull request" bn="পুল রিকোয়েস্ট" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 92} en="prompts/**" bn="prompts/**" /> : null}

        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone="yellow" icon="level" dim={step < 1} active={step >= 1 && step <= 5} lines={[<SvgT key="a" en="Eval gate" bn="ইভাল গেট" />, <SvgT key="b" en="PR check" bn="PR চেক" />]} />
        {ran ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en={`${passedCount(step)} / ${blockingTotal(step)} pass`} bn={`${passedCount(step)} / ${blockingTotal(step)} পাস`} tone={split ? "green" : "paper"} /> : null}
        {step === 3 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 22} en={`cost ${money(COST_PER_CASE)} ≤ ${money(COST_LIMIT)}`} bn={`খরচ ${money(COST_PER_CASE)} ≤ ${money(COST_LIMIT)}`} tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 22} en={`${rate}% ${rate < threshold ? "<" : "≥"} ${threshold}%`} bn={`${rate}% ${rate < threshold ? "<" : "≥"} ${threshold}%`} /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 22} en={verdict.en} bn={verdict.bn} tone={blocked ? "paper" : "green"} /> : null}

        <IsoCube x={MERGE.x} y={MERGE.y} w={MERGE.w} tone="green" icon="tick" dim={!decided || blocked} lines={[<SvgT key="a" en="Merge" bn="মার্জ" />]} />
        {decided ? <Pill className="dts-hop" x={MERGE.x} y={MERGE.y - MERGE.w * 1.155 - 18} en={blocked ? "merge blocked" : "merge open"} bn={blocked ? "merge আটকানো" : "merge খোলা"} tone={blocked ? "paper" : "green"} /> : null}
        {decided && blocked ? <Pill className="dts-hop" x={MERGE.x} y={MERGE.y + MERGE.w * 1.155 + 22} en={`comment: case ${FLAKY_CASE}`} bn={`কমেন্ট: কেস ${FLAKY_CASE}`} /> : null}

        <IsoCube x={SCHED.x} y={SCHED.y} w={SCHED.w} tone="blue" icon="clock" dim={!split} lines={[<SvgT key="a" en="Schedule" bn="শিডিউল" />]} />
        {split ? <Pill className="dts-hop" x={SCHED.x} y={SCHED.y - SCHED.w * 1.155 - 18} en="flaky suite" bn="flaky suite" /> : null}

        {/* The cases, one cell each. */}
        {ran ? (
          <g>
            <text x={X0} y={362} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`${blockingTotal(step)} cases in the gate →`} bn={`গেটে ${blockingTotal(step)}টি কেস →`} />
            </text>
            {cases.map((c, i) => {
              const x = X0 + i * (CELL_W + GAP);
              const fill = c === "pass" ? "#4f9a58" : c === "flaky-fail" ? "#d0683a" : "none";
              return (
                <g key={i}>
                  <rect x={x} y={372} width={CELL_W} height={30} rx={5} fill={fill} stroke={c === "moved" ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={c === "moved" ? "4 4" : undefined} style={noTrans} />
                  {c !== "moved" ? (
                    <text x={x + CELL_W / 2} y={392} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                      {c === "pass" ? "✓" : "✗"}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* The pass rate bar and the threshold line. */}
        {ran ? (
          <g>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={11} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
            <rect x={BAR.x} y={BAR.y} width={barX(rate) - BAR.x} height={BAR.h} rx={11} fill={step >= 4 && rate < threshold ? "#d0683a" : "#4f9a58"} stroke="#46413b" strokeWidth={2} style={noTrans} />
            <Pill className="dts-hop" x={Math.min(barX(rate), 700)} y={421} en={`pass rate ${rate}%`} bn={`পাস হার ${rate}%`} />
          </g>
        ) : null}
        {step >= 4 ? (
          <g>
            <line x1={tx} y1={BAR.y - 10} x2={tx} y2={BAR.y + BAR.h + 10} stroke="#1d1b18" strokeWidth={3} strokeLinecap="round" />
            <Pill className="dts-hop" x={Math.min(Math.max(tx, 130), 700)} y={490} en={`threshold ${threshold}%`} bn={`threshold ${threshold}%`} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Threshold" bn="threshold" />
          </span>
          <input
            type="range"
            min={THRESHOLD_MIN}
            max={THRESHOLD_MAX}
            step={THRESHOLD_STEP}
            value={threshold}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampThreshold(Number(e.target.value));
              setThreshold(v);
              onLive(v);
            }}
          />
          <span>{threshold}%</span>
        </label>
      </div>
    </div>
  );
}
