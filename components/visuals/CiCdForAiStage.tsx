"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CASES, DEFAULT_PASSES, MAX_PASSES, MIN_PASSES, NEED, PINNED_MODEL, THRESHOLD_PCT, clampPasses, failedCells, gate, needed, passRate, runPasses, runsPassing, toleranceAt } from "@/lib/visuals/ci-cd-for-ai";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 170 };
const EVAL = { x: 340, y: 170, w: 52 };
const GATE = { x: 560, y: 170, w: 52 };
const DEPLOY = { x: 735, y: 170, w: 40 };

const A1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
const B1 = [EVAL.x - EVAL.w - 10, EVAL.y] as const;
const A2 = [EVAL.x + EVAL.w + 10, EVAL.y] as const;
const B2 = [GATE.x - GATE.w - 10, GATE.y] as const;
const A3 = [GATE.x + GATE.w + 10, GATE.y] as const;
const B3 = [DEPLOY.x - DEPLOY.w - 10, DEPLOY.y] as const;

const PASS = "#4f9a58";
const FAIL = "#d0683a";
const GRID_X = 133;
const CELL = 30;
const GAP = 6;
const BAR_W = 15 * CELL + 14 * GAP;

/** One pass of the cases as a row of cells: green passed, rust failed. */
function Cells({ passed, x0, y, w, h, gap, perRow, rows, reduced }: { passed: number | null; x0: number; y: number; w: number; h: number; gap: number; perRow: number; rows: number; reduced: boolean }) {
  const failed = passed === null ? [] : failedCells(passed);
  return (
    <>
      {Array.from({ length: perRow * rows }, (_, i) => {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const x = x0 + col * (w + gap);
        const cy = y + row * (h + 10);
        const bad = failed.includes(i);
        const fill = passed === null ? "none" : bad ? FAIL : PASS;
        return (
          <g key={i}>
            <rect x={x} y={cy} width={w} height={h} rx={5} fill={fill} stroke={passed === null ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={passed === null ? "4 4" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            {passed !== null && w >= 20 ? (
              <text x={x + w / 2} y={cy + h / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                {bad ? "✗" : "✓"}
              </text>
            ) : null}
          </g>
        );
      })}
    </>
  );
}

/** A pipeline with an eval gate: pass rate against a threshold, then three flaky runs and a tolerance. */
export function CiCdForAiStage({ step, reduced, onLive }: StageProps) {
  const [passes, setPasses] = useState(DEFAULT_PASSES);
  const tol = toleranceAt(step);
  const rate = passRate(passes);
  const open = gate(passes);
  const runs = runPasses(passes);
  const allPass = runsPassing(passes, tol) === runs.length;
  const multi = step >= 6;
  const deployOpen = multi ? allPass : step >= 5 && open;
  const showEval = step >= 2;
  const showGrid = step >= 3 && !multi;

  const label = useBn(`CI pipeline with an eval gate: ${passes} of ${CASES} cases pass, threshold ${THRESHOLD_PCT}%`, `eval গেটসহ CI পাইপলাইন: ${CASES}টির মধ্যে ${passes}টা কেস পাস, থ্রেশহোল্ড ${THRESHOLD_PCT}%`);
  const group = useBn("Model quality", "মডেলের মান");
  const sliderLabel = useBn(`Passing cases, ${passes} of ${CASES}`, `পাস করা কেস, ${CASES}টির মধ্যে ${passes}টা`);

  const link1 = step >= 1 ? "request" : "idle";
  const link2 = step >= 4 ? "request" : "idle";
  const link3 = deployOpen ? "response" : step === 5 ? "skipped" : "idle";
  const gateLine = step >= 5 && !multi ? (open ? { en: "open", bn: "খোলা" } : { en: "blocked", bn: "বন্ধ" }) : { en: `≥ ${THRESHOLD_PCT}%`, bn: `≥ ${THRESHOLD_PCT}%` };
  const gateNote = multi ? { en: `${runsPassing(passes, tol)} of ${runs.length} runs pass`, bn: `${runs.length}টির ${runsPassing(passes, tol)}টা পাস` } : { en: `${passes} / ${CASES} = ${rate}%`, bn: `${passes} / ${CASES} = ${rate}%` };
  const barX = (pct: number) => GRID_X + (BAR_W * pct) / 100;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={EVAL.x} y={EVAL.y + EVAL.w * 0.75} w={EVAL.w * 1.55} active={step >= 2 && step <= 3} />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={step >= 4} />
        <Tile x={DEPLOY.x} y={DEPLOY.y + DEPLOY.w * 0.75} w={DEPLOY.w * 1.55} active={deployOpen} />

        <Link id="ci-link-1" from={A1} to={B1} state={link1} bend={0} />
        <Link id="ci-link-2" from={A2} to={B2} state={link2} bend={0} />
        <Link id="ci-link-3" from={A3} to={B3} state={link3} bend={0} />
        {!reduced && (step === 1 || step === 2) ? <Traveller path={linkPath(A1, B1, 0)} colour={FAIL} /> : null}
        {!reduced && (step === 4 || multi) ? <Traveller path={linkPath(A2, B2, 0)} colour={FAIL} /> : null}
        {!reduced && deployOpen ? <Traveller path={linkPath(A3, B3, 0)} colour={PASS} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · Commit" bn="আপনি · কমিট" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x} y={75} en="prompts/ changed" bn="prompts/ বদলেছে" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={228} y={100} en="unit tests ✓" bn="ইউনিট টেস্ট ✓" /> : null}

        <IsoCube x={EVAL.x} y={EVAL.y} w={EVAL.w} tone="blue" icon="steps" dim={!showEval} active={step === 2 || step === 3} lines={[<SvgT key="a" en="Eval" bn="Eval" />, <SvgT key="b" en={`${CASES} cases`} bn={`${CASES}টি কেস`} />]} />
        {showEval ? <Pill className="dts-hop" x={EVAL.x} y={EVAL.y + EVAL.w * 1.155 + 22} en={`pinned: ${PINNED_MODEL}`} bn={`পিন: ${PINNED_MODEL}`} tone="green" /> : null}

        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone={step >= 5 && !multi && !open ? "violet" : step >= 5 && !multi ? "green" : "yellow"} icon="level" dim={step < 4} active={step >= 4} lines={[<SvgT key="a" en="Gate" bn="গেট" />, <SvgT key="b" en={gateLine.en} bn={gateLine.bn} />]} />
        {step >= 4 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en={gateNote.en} bn={gateNote.bn} /> : null}
        {step >= 4 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 22} en={`needs ≥ ${needed(tol)} / ${CASES}`} bn={`লাগবে ≥ ${needed(tol)} / ${CASES}`} /> : null}

        <IsoCube x={DEPLOY.x} y={DEPLOY.y} w={DEPLOY.w} tone="green" icon="download" dim={!deployOpen} active={deployOpen} lines={[<SvgT key="a" en="Deploy" bn="ডিপ্লয়" />]} />
        {step >= 5 ? <Pill className="dts-hop" x={DEPLOY.x} y={DEPLOY.y + DEPLOY.w * 1.155 + 22} en={deployOpen ? "deployed" : "blocked"} bn={deployOpen ? "ডিপ্লয় হয়েছে" : "আটকানো"} tone={deployOpen ? "green" : "paper"} /> : null}

        {/* The cases of one run. */}
        {showEval && !multi ? (
          <>
            <text x={GRID_X} y={290} fontSize="12" fontWeight="700" fill="#34302b">
              {step >= 3 ? <SvgT en="graded by code · exact match" bn="কোড দিয়ে গ্রেড · exact match" /> : <SvgT en="eval set · cases wait for the model" bn="eval সেট · কেস মডেলের অপেক্ষায়" />}
            </text>
            <Cells passed={showGrid ? passes : null} x0={GRID_X} y={300} w={CELL} h={32} gap={GAP} perRow={15} rows={2} reduced={reduced} />
          </>
        ) : null}
        {step >= 4 && !multi ? (
          <>
            <rect x={GRID_X} y={420} width={BAR_W} height={16} rx={8} fill="none" stroke="#46413b" strokeWidth={1.5} />
            <rect x={GRID_X} y={420} width={Math.max(0, (BAR_W * rate) / 100)} height={16} rx={8} fill={open ? PASS : FAIL} style={reduced ? undefined : { transition: "width 300ms ease" }} />
            <line x1={barX(THRESHOLD_PCT)} y1={414} x2={barX(THRESHOLD_PCT)} y2={442} stroke="#1d1b18" strokeWidth={2.5} />
            <text x={barX(THRESHOLD_PCT)} y={460} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`threshold ${THRESHOLD_PCT}% = ${NEED} of ${CASES}`} bn={`থ্রেশহোল্ড ${THRESHOLD_PCT}% = ${CASES}-এর ${NEED}`} />
            </text>
            <text x={GRID_X} y={460} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`pass rate ${rate}%`} bn={`পাস রেট ${rate}%`} />
            </text>
          </>
        ) : null}

        {/* The aha: the same prompt, three runs, three results. */}
        {multi ? (
          <>
            <text x={GRID_X} y={282} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="same prompt, three runs (example noise: 1 case)" bn="একই প্রম্পট, তিন রান (উদাহরণ নয়েজ: 1 কেস)" />
            </text>
            {runs.map((p, r) => {
              const y = 295 + r * 40;
              const ok = gate(p, tol);
              return (
                <g key={r}>
                  <text x={140} y={y + 17} textAnchor="end" fontSize="12" fontWeight="700" fill="#1d1b18">
                    <SvgT en={`run ${r + 1}`} bn={`রান ${r + 1}`} />
                  </text>
                  <Cells passed={p} x0={150} y={y} w={14} h={24} gap={3} perRow={30} rows={1} reduced={reduced} />
                  <Pill className="dts-hop" x={725} y={y + 12} en={`${p} / ${CASES} ${ok ? "✓" : "✗"}`} bn={`${p} / ${CASES} ${ok ? "✓" : "✗"}`} tone={ok ? "green" : "paper"} />
                </g>
              );
            })}
            <text x={400} y={440} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`pass needs ≥ ${needed(tol)} of ${CASES}${tol > 0 ? ` (${NEED} − ${tol} tolerance)` : ""}`} bn={`পাস করতে লাগবে ${CASES}-এর ≥ ${needed(tol)}${tol > 0 ? ` (${NEED} − ${tol} টলারেন্স)` : ""}`} />
            </text>
          </>
        ) : null}
        {step >= 3 ? (
          <text x={400} y={485} textAnchor="middle" fontSize="12" fill="#34302b">
            <SvgT en="✓ passed   ✗ failed" bn="✓ পাস   ✗ ফেল" />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="btn btn-outline" style={{ gap: 10 }}>
          <T en="Passing cases" bn="পাস করা কেস" />
          <input
            type="range"
            min={MIN_PASSES}
            max={MAX_PASSES}
            step={1}
            value={passes}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampPasses(Number(e.target.value));
              setPasses(v);
              onLive(v);
            }}
            style={{ accentColor: "#d0683a" }}
          />
          <span>{`${passes} / ${CASES}`}</span>
        </label>
      </div>
    </div>
  );
}
