"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CASES, THRESHOLD_DEFAULT, THRESHOLD_MAX, THRESHOLD_MIN, WEAK_EXTRA, cellsAt, clampThreshold, gateAt, gateOk, passesAt, rateAt, rerunRates, type Cell } from "@/lib/visuals/ai-evals";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const Y = 150;
const CASEFILE = { x: 95, w: 46 };
const AI = { x: 285, w: 50 };
const GRADER = { x: 490, w: 56 };
const GATE = { x: 700, w: 52 };

const CELL_FILL: Record<Cell, string> = { empty: "none", output: "#e3d8c8", pass: "#4f9a58", fail: "#d0683a", weak: "#e0b040" };
const CELL_GLYPH: Record<Cell, string> = { empty: "", output: "", pass: "✓", fail: "✗", weak: "!" };
const COLS = 25;
const CELL = 22;
const GAP = 4;
const BAR = { x0: 150, x1: 650, y: 410 };
const barX = (percent: number) => BAR.x0 + ((percent - THRESHOLD_MIN) / (THRESHOLD_MAX - THRESHOLD_MIN)) * (BAR.x1 - BAR.x0);

/** The eval run: case file, AI feature, grader, gate; a grid of 50 cases; a scale for the pass rate and the threshold. */
export function AiEvalsStage({ step, reduced, onLive }: StageProps) {
  const [threshold, setThreshold] = useState(THRESHOLD_DEFAULT);
  const cells = cellsAt(step);
  const rate = rateAt(step);
  const gate = gateAt(step, threshold);
  const passes = passesAt(step);
  const weak = step >= 7;
  const runs = rerunRates();
  const showRuns = step === 6;
  const showThreshold = step >= 4;

  const label = useBn(`Eval run: ${CASES} cases, ${passes} passes, gate threshold ${threshold}%`, `eval রান: ${CASES}টা কেস, ${passes}টা pass, gate-এর সীমা ${threshold}%`);
  const group = useBn("Gate", "গেট");
  const sliderLabel = useBn("Gate threshold in percent", "gate-এর সীমা শতাংশে");

  const x0 = (800 - (COLS * CELL + (COLS - 1) * GAP)) / 2;
  const a1 = [CASEFILE.x + CASEFILE.w + 10, Y] as const;
  const b1 = [AI.x - AI.w - 10, Y] as const;
  const a2 = [AI.x + AI.w + 10, Y] as const;
  const b2 = [GRADER.x - GRADER.w - 10, Y] as const;
  const a3 = [GRADER.x + GRADER.w + 10, Y] as const;
  const b3 = [GATE.x - GATE.w - 10, Y] as const;
  const mid = (a: readonly [number, number], b: readonly [number, number]) => (a[0] + b[0]) / 2;
  const gateColour = gate === null ? "#46413b" : gate ? "#4f9a58" : "#d0683a";
  const dotColour = step >= 3 && gate === false ? "#d0683a" : "#4f9a58";
  const gateTone = gate === null ? "violet" : gate ? "green" : "yellow";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CASEFILE.x} y={Y + CASEFILE.w * 0.75} w={CASEFILE.w * 1.55} active={step === 0} />
        <Tile x={AI.x} y={Y + AI.w * 0.75} w={AI.w * 1.55} active={step === 1 || step === 6} />
        <Tile x={GRADER.x} y={Y + GRADER.w * 0.75} w={GRADER.w * 1.55} active={step === 2 || weak} />
        <Tile x={GATE.x} y={Y + GATE.w * 0.75} w={GATE.w * 1.55} active={step >= 4 && step !== 6} />

        <Link id="ev-link-1" from={a1} to={b1} state={step >= 1 ? "request" : "idle"} bend={0} />
        <Link id="ev-link-2" from={a2} to={b2} state={step >= 2 ? "request" : "idle"} bend={0} />
        <Link id="ev-link-3" from={a3} to={b3} state={step >= 3 ? (gate === false ? "request" : "response") : "idle"} bend={0} />
        {!reduced && (step === 1 || step === 6) ? <Traveller path={linkPath(a1, b1, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={linkPath(a2, b2, 0)} colour="#d0683a" /> : null}
        {!reduced && step >= 3 && step !== 6 ? <Traveller path={linkPath(a3, b3, 0)} colour={dotColour} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={mid(a1, b1)} y={Y - 22} en={`${CASES} inputs`} bn={`${CASES} ইনপুট`} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={mid(a2, b2)} y={Y - 22} en={`${CASES} outputs`} bn={`${CASES} আউটপুট`} /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={mid(a3, b3)} y={Y - 22} en={`${passes} pass`} bn={`${passes} পাস`} tone={weak ? "paper" : "green"} /> : null}

        <IsoCube x={CASEFILE.x} y={Y} w={CASEFILE.w} tone="blue" icon="steps" active={step === 0} lines={[<SvgT key="a" en="Case file" bn="কেস ফাইল" />]} />
        <Pill className="dts-hop" x={CASEFILE.x} y={Y - CASEFILE.w * 1.155 - 18} en={`${CASES} cases`} bn={`${CASES}টা কেস`} />

        <IsoCube x={AI.x} y={Y} w={AI.w} tone="violet" icon="server" active={step === 1 || step === 6} dim={step < 1} lines={[<SvgT key="a" en="AI feature" bn="AI ফিচার" />]} />
        {step >= 6 && step === 6 ? <Pill className="dts-hop" x={AI.x} y={Y - AI.w * 1.155 - 18} en="--repeat" bn="--repeat" /> : null}

        <IsoCube x={GRADER.x} y={Y} w={GRADER.w} tone={weak ? "yellow" : "green"} icon="tick" active={step === 2 || weak} dim={step < 2} lines={[<SvgT key="a" en="Grader" bn="grader" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={GRADER.x} y={Y + GRADER.w * 1.155 + 22} en={weak ? "unchecked judge" : "code · LLM · human"} bn={weak ? "যাচাইহীন জাজ" : "কোড · LLM · মানুষ"} tone={weak ? "paper" : "green"} /> : null}

        <IsoCube x={GATE.x} y={Y} w={GATE.w} tone={gateTone} icon="level" active={step >= 4 && step !== 6} dim={step < 3} lines={[<SvgT key="a" en="Gate" bn="গেট" />, <SvgT key="b" en={showThreshold ? `≥ ${threshold}%` : "?"} bn={showThreshold ? `≥ ${threshold}%` : "?"} />]} />
        {gate !== null && step >= 5 && step !== 6 ? <Pill className="dts-hop" x={GATE.x} y={Y + GATE.w * 1.155 + 22} en={gate ? "ship" : "stop the build"} bn={gate ? "ship করুন" : "বিল্ড থামান"} tone={gate ? "green" : "paper"} /> : null}
        {step === 4 ? <Pill className="dts-hop" x={GATE.x} y={Y + GATE.w * 1.155 + 22} en="compare" bn="তুলনা" /> : null}

        {/* The grid of cases: one cell for each case. */}
        <text x={x0} y={262} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`${CASES} cases →`} bn={`${CASES}টা কেস →`} />
        </text>
        {cells.map((cell, i) => {
          const x = x0 + (i % COLS) * (CELL + GAP);
          const y = 270 + Math.floor(i / COLS) * (CELL + GAP);
          return (
            <g key={i}>
              <rect x={x} y={y} width={CELL} height={CELL} rx={4} fill={CELL_FILL[cell]} stroke={cell === "empty" ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={cell === "empty" ? "4 4" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {CELL_GLYPH[cell] ? (
                <text x={x + CELL / 2} y={y + 16} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                  {CELL_GLYPH[cell]}
                </text>
              ) : null}
            </g>
          );
        })}
        <text x={400} y={340} textAnchor="middle" fontSize="12" fill="#34302b">
          {step >= 2 ? (
            <SvgT en={weak ? `✓ pass   ✗ fail   ! bad output marked pass (${WEAK_EXTRA})` : "✓ pass   ✗ fail"} bn={weak ? `✓ পাস   ✗ ফেইল   ! খারাপ আউটপুট পাস হয়েছে (${WEAK_EXTRA})` : "✓ পাস   ✗ ফেইল"} />
          ) : (
            <SvgT en="the same fixed set of cases every run" bn="প্রতি রানে একই নির্দিষ্ট কেসের সেট" />
          )}
        </text>

        {/* The scale of the pass rate, from 80% to 100%, with the threshold line. */}
        {step >= 3 ? (
          <g>
            <rect x={BAR.x0} y={BAR.y - 5} width={BAR.x1 - BAR.x0} height={10} rx={5} fill="#e3d8c8" stroke="#46413b" strokeWidth={1.5} />
            {showThreshold ? (
              <g>
                <rect x={barX(threshold)} y={BAR.y - 5} width={BAR.x1 - barX(threshold)} height={10} fill="#cfe3b2" opacity={0.9} />
                <line x1={barX(threshold)} x2={barX(threshold)} y1={BAR.y - 24} y2={BAR.y + 24} stroke="#1d1b18" strokeWidth={3} strokeLinecap="round" />
                <Pill className="dts-hop" x={barX(threshold)} y={BAR.y - 40} en={`threshold ${threshold}%`} bn={`সীমা ${threshold}%`} />
              </g>
            ) : null}
            <text x={BAR.x0 - 14} y={BAR.y + 4} textAnchor="end" fontSize="12" fill="#34302b">
              <SvgT en={`${THRESHOLD_MIN}%`} bn={`${THRESHOLD_MIN}%`} />
            </text>
            <text x={BAR.x1 + 14} y={BAR.y + 4} fontSize="12" fill="#34302b">
              <SvgT en={`${THRESHOLD_MAX}%`} bn={`${THRESHOLD_MAX}%`} />
            </text>
            {showRuns
              ? runs.map((r, k) => {
                  const ok = gateOk(r, threshold);
                  return (
                    <g key={k}>
                      <circle cx={barX(r)} cy={BAR.y} r={11} fill={showThreshold ? (ok ? "#4f9a58" : "#d0683a") : "#fffaf2"} stroke="#1d1b18" strokeWidth={2} />
                      <text x={barX(r)} y={BAR.y + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                        {k + 1}
                      </text>
                      <Pill className="dts-hop" x={barX(r)} y={BAR.y + 40} en={`${r}%`} bn={`${r}%`} tone={ok ? "green" : "paper"} />
                    </g>
                  );
                })
              : null}
            {!showRuns && rate !== null ? (
              <g>
                {weak ? <circle cx={barX(passRateReal())} cy={BAR.y} r={9} fill="#fffaf2" stroke="#46413b" strokeWidth={2} strokeDasharray="3 3" /> : null}
                <circle cx={barX(rate)} cy={BAR.y} r={11} fill={gate === null ? "#fffaf2" : gate ? "#4f9a58" : "#d0683a"} stroke={gateColour} strokeWidth={3} />
                <Pill className="dts-hop" x={barX(rate)} y={BAR.y + 40} en={`${rate}%`} bn={`${rate}%`} tone={gate === false ? "paper" : "green"} />
                {weak ? <Pill className="dts-hop" x={barX(passRateReal())} y={BAR.y + 40} en={`${passRateReal()}%`} bn={`${passRateReal()}%`} /> : null}
              </g>
            ) : null}
          </g>
        ) : null}
        {step < 3 ? (
          <g>
            <Glyph name="steps" x={400} y={410} size={26} colour="#c6bbac" />
            <text x={400} y={448} textAnchor="middle" fontSize="12" fill="#34302b">
              <SvgT en="no pass rate yet" bn="এখনও pass rate নেই" />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Gate threshold" bn="gate-এর সীমা" />
          </span>
          <input
            type="range"
            min={THRESHOLD_MIN}
            max={THRESHOLD_MAX}
            step={1}
            value={threshold}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampThreshold(Number(e.target.value));
              setThreshold(v);
              onLive(v);
            }}
          />
          <span aria-hidden="true">{threshold}%</span>
        </label>
      </div>
    </div>
  );
}

/** The real pass rate (46 of 50), shown next to the weak grader's rate. */
function passRateReal(): number {
  return rateAt(3) ?? 0;
}
