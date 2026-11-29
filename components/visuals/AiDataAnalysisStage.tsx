"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { barsAt, groupSum, handCount, fixed, wrongShipped, ROWS, NEW_EXPORT_ROWS, FAILED_TOTAL, BLANK_DROPPED, STEP } from "@/lib/visuals/ai-data-analysis";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const LAPTOP = { x: 120, y: 380 };
const CSV = { x: 130, y: 160, w: 50 };
const AI = { x: 400, y: 250, w: 62 };
const CHART = { x: 670, y: 200 };
const HAND = { x: 640, y: 415, w: 46 };

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A point on the edge of a shape of radius r, towards another point. */
function anchor(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

/** Where the middle of a curved link is, so a pill can sit on it. */
function curveMid(a: Pt, b: Pt, bend: number): Pt {
  return [r2((a[0] + b[0]) / 2 - (b[1] - a[1]) * (bend / 2)), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * (bend / 2))];
}

const C_LAPTOP: Pt = [LAPTOP.x, LAPTOP.y - 8];
const C_CSV: Pt = [CSV.x, CSV.y];
const C_AI: Pt = [AI.x, AI.y];
const C_CHART: Pt = [CHART.x, CHART.y - 5];
const C_HAND: Pt = [HAND.x, HAND.y];
const R_LAPTOP = 78;
const R_CSV = 62;
const R_AI = 72;
const R_CHART = 80;
const R_HAND = 58;

type LinkSpec = { id: string; a: Pt; b: Pt; bend: number };
function spec(id: string, from: Pt, rFrom: number, to: Pt, rTo: number, bend = 0.18): LinkSpec {
  return { id, a: anchor(from, rFrom, to), b: anchor(to, rTo, from), bend };
}

const L_LOAD = spec("aida-load", C_LAPTOP, R_LAPTOP, C_CSV, R_CSV);
const L_ASK = spec("aida-ask", C_LAPTOP, R_LAPTOP, C_AI, R_AI);
const L_DATA = spec("aida-data", C_CSV, R_CSV, C_AI, R_AI);
const L_OUT = spec("aida-out", C_AI, R_AI, C_CHART, R_CHART);
const L_HAND = spec("aida-hand", C_LAPTOP, R_LAPTOP, C_HAND, R_HAND, 0);
const L_COMPARE = spec("aida-compare", C_HAND, R_HAND, C_CHART, R_CHART, 0);
const L_STALE = spec("aida-stale", C_CSV, R_CSV, C_CHART, R_CHART, -0.2);

const BAR_X: Record<string, number> = { a: 622, b: 654, c: 686, blank: 718 };
const BASE = 236;

/** The chart card: bars for the groups, drawn flat on a slab. */
function ChartCard({ step, checked }: { step: number; checked: boolean }) {
  const bars = barsAt(step, checked);
  const ghost = checked && step === STEP.check;
  const stale = step >= STEP.stale;
  return (
    <g>
      <rect x={595.5} y={139} width={156} height={115} rx={8} fill="#1d1b18" opacity={0.18} />
      <rect x={592} y={135} width={156} height={115} rx={8} fill="#fffaf2" stroke="#46413b" strokeWidth={stale ? 1.5 : 2.2} strokeDasharray={stale ? "5 4" : undefined} />
      <text x={670} y={154} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d1b18">
        <SvgT en="failed by suite" bn="suite ধরে ফেল" />
      </text>
      <path d={`M600 ${BASE}H740`} stroke="#46413b" strokeWidth={1.2} />
      {bars.map((b) => {
        const h = b.n * 2;
        const x = BAR_X[b.id] ?? 0;
        return (
          <g key={b.id}>
            <rect x={x - 11} y={BASE - h} width={22} height={h} fill={b.id === "blank" ? "#f0c460" : "#9dbde4"} stroke="#46413b" strokeWidth={1.6} />
            <text x={x} y={BASE - h - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d1b18">
              {b.n}
            </text>
          </g>
        );
      })}
      {ghost ? (
        <g>
          <rect x={BAR_X.blank - 11} y={BASE - BLANK_DROPPED * 2} width={22} height={BLANK_DROPPED * 2} fill="none" stroke="#d0683a" strokeWidth={1.6} strokeDasharray="3 3" />
          <text x={BAR_X.blank} y={BASE - BLANK_DROPPED * 2 - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#d0683a">
            ?
          </text>
        </g>
      ) : null}
    </g>
  );
}

/** From CSV to chart, with a switch that turns the check on or off. */
export function AiDataAnalysisStage({ step, reduced, onLive }: StageProps) {
  const [checked, setChecked] = useState(true);
  const label = useBn("A question goes from a CSV to a chart, and you check the code", "একটা প্রশ্ন CSV থেকে চার্ট পর্যন্ত যায়, আর আপনি কোড যাচাই করেন");
  const group = useBn("Check", "যাচাই");
  const onLabel = useBn("Check on", "যাচাই চালু");
  const offLabel = useBn("Check off", "যাচাই বন্ধ");

  const hand = handCount(step, checked);
  const sum = groupSum(step, checked);
  const isFixed = fixed(step, checked);
  const shipped = wrongShipped(step, checked);
  const stale = step >= STEP.stale;
  const running = step === STEP.run;
  const answered = step >= STEP.answer;
  const csvRows = stale ? NEW_EXPORT_ROWS : ROWS;
  const showCode = step >= STEP.write && step < STEP.stale;
  const codeText = isFixed ? { en: `dropna(): ${BLANK_DROPPED} rows lost`, bn: `dropna(): ${BLANK_DROPPED} সারি বাদ` } : { en: "groupby('suite')", bn: "কোড: groupby('suite')" };
  const showCompare = checked && step >= STEP.check && step < STEP.stale;
  const topNote = stale
    ? { en: "chart: old data", bn: "চার্ট: পুরোনো ডেটা", green: false }
    : isFixed
      ? { en: "fixed: blank suite", bn: "ঠিক: ফাঁকা suite", green: true }
      : shipped
        ? { en: "wrong count shipped", bn: "ভুল সংখ্যা পাঠানো", green: false }
        : null;

  const askState = step === STEP.ask ? "request" : step > STEP.ask ? "request" : "idle";
  const outState = step === STEP.run ? "request" : answered ? "response" : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === STEP.ask} />
        <Tile x={CSV.x} y={CSV.y + 38} w={80} active={step === STEP.load} />
        <Tile x={AI.x} y={AI.y + 48} w={96} active={step === STEP.write || running} />
        <Tile x={CHART.x} y={CHART.y + 52} w={105} active={answered && !stale} />
        <Tile x={HAND.x} y={HAND.y + 35} w={72} active={hand !== null && step === STEP.check} />

        <Link id={L_LOAD.id} from={L_LOAD.a} to={L_LOAD.b} state={step === STEP.load ? "request" : "response"} bend={L_LOAD.bend} />
        <Link id={L_DATA.id} from={L_DATA.a} to={L_DATA.b} state={step >= STEP.ask ? "request" : "idle"} bend={L_DATA.bend} />
        <Link id={L_ASK.id} from={L_ASK.a} to={L_ASK.b} state={step >= STEP.ask ? askState : "idle"} bend={L_ASK.bend} />
        <Link id={L_OUT.id} from={L_OUT.a} to={L_OUT.b} state={outState} bend={L_OUT.bend} />
        {step >= STEP.check && step < STEP.stale ? <Link id={L_HAND.id} from={L_HAND.a} to={L_HAND.b} state={checked ? "request" : "skipped"} bend={L_HAND.bend} /> : null}
        {showCompare ? <Link id={L_COMPARE.id} from={L_COMPARE.a} to={L_COMPARE.b} state="request" bend={L_COMPARE.bend} /> : null}
        {stale ? <Link id={L_STALE.id} from={L_STALE.a} to={L_STALE.b} state="skipped" bend={L_STALE.bend} /> : null}

        {!reduced && step === STEP.load ? <Traveller path={linkPath(L_LOAD.b, L_LOAD.a, L_LOAD.bend)} colour="#4f9a58" /> : null}
        {!reduced && step === STEP.ask ? <Traveller path={linkPath(L_ASK.a, L_ASK.b, L_ASK.bend)} /> : null}
        {!reduced && running ? <Traveller path={linkPath(L_OUT.a, L_OUT.b, L_OUT.bend)} /> : null}
        {!reduced && step === STEP.answer ? <Traveller path={linkPath(L_OUT.a, L_OUT.b, L_OUT.bend)} colour="#4f9a58" /> : null}
        {!reduced && step === STEP.check && checked ? <Traveller path={linkPath(L_HAND.a, L_HAND.b, L_HAND.bend)} /> : null}

        {step === STEP.load ? <Pill className="dts-hop" x={curveMid(L_LOAD.a, L_LOAD.b, L_LOAD.bend)[0]} y={curveMid(L_LOAD.a, L_LOAD.b, L_LOAD.bend)[1]} en="load" bn="লোড" /> : null}
        {step >= STEP.ask && step < STEP.answer ? <Pill className="dts-hop" x={curveMid(L_ASK.a, L_ASK.b, L_ASK.bend)[0]} y={curveMid(L_ASK.a, L_ASK.b, L_ASK.bend)[1]} en="failed by suite" bn="suite ধরে ফেল" /> : null}
        {running ? <Pill className="dts-hop" x={curveMid(L_OUT.a, L_OUT.b, L_OUT.bend)[0]} y={curveMid(L_OUT.a, L_OUT.b, L_OUT.bend)[1]} en="run" bn="চালান" /> : null}
        {answered && !stale ? <Pill className="dts-hop" x={curveMid(L_OUT.a, L_OUT.b, L_OUT.bend)[0]} y={curveMid(L_OUT.a, L_OUT.b, L_OUT.bend)[1]} en={`${sum}`} bn={`${sum}`} tone={isFixed ? "green" : "paper"} /> : null}
        {step >= STEP.check && step < STEP.stale ? <Pill className="dts-hop" x={curveMid(L_HAND.a, L_HAND.b, L_HAND.bend)[0]} y={curveMid(L_HAND.a, L_HAND.b, L_HAND.bend)[1]} en={checked ? "count by hand" : "no hand count"} bn={checked ? "হাতে গোনা" : "হাতে গোনা নেই"} /> : null}
        {showCompare ? <Pill className="dts-hop" x={curveMid(L_COMPARE.a, L_COMPARE.b, L_COMPARE.bend)[0]} y={curveMid(L_COMPARE.a, L_COMPARE.b, L_COMPARE.bend)[1]} en={isFixed ? `${sum} = ${FAILED_TOTAL}` : `${sum} ≠ ${FAILED_TOTAL}`} bn={isFixed ? `${sum} = ${FAILED_TOTAL}` : `${sum} ≠ ${FAILED_TOTAL}`} tone={isFixed ? "green" : "paper"} /> : null}
        {stale ? <Pill className="dts-hop" x={curveMid(L_STALE.a, L_STALE.b, L_STALE.bend)[0]} y={curveMid(L_STALE.a, L_STALE.b, L_STALE.bend)[1]} en="no link" bn="যোগ নেই" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === STEP.ask || step === STEP.check} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />

        <IsoCube x={CSV.x} y={CSV.y} w={CSV.w} tone="blue" icon="db" active={step === STEP.load || stale} lines={[<SvgT key="a" en="results.csv" bn="রেজাল্ট CSV" />, <SvgT key="b" en={`${csvRows} rows`} bn={`${csvRows} সারি`} />]} />
        <IsoCube x={AI.x} y={AI.y} w={AI.w} tone="violet" icon="server" active={step === STEP.write || running} lines={[<SvgT key="a" en="AI + code" bn="AI + কোড" />, <SvgT key="b" en="sandbox" bn="স্যান্ডবক্স" />]} />
        <IsoCube x={HAND.x} y={HAND.y} w={HAND.w} tone="green" icon="tick" active={hand !== null && step === STEP.check} dim={hand === null} lines={[<SvgT key="a" en="Your count" bn="আপনার গোনা" />, <SvgT key="b" en={hand === null ? "—" : `${hand} failed`} bn={hand === null ? "—" : `${hand} ফেল`} />]} />

        <ChartCard step={step} checked={checked} />

        {showCode ? <Pill className="dts-hop" x={AI.x} y={AI.y - 110} en={codeText.en} bn={codeText.bn} tone={isFixed ? "green" : "paper"} /> : null}
        {topNote ? <Pill className="dts-hop" x={CHART.x} y={CHART.y - 88} en={topNote.en} bn={topNote.bn} tone={topNote.green ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={checked} aria-label={onLabel} onClick={() => { setChecked(true); onLive(true); }}>
          <T en="Check on" bn="যাচাই চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!checked} aria-label={offLabel} onClick={() => { setChecked(false); onLive(false); }}>
          <T en="Check off" bn="যাচাই বন্ধ" />
        </button>
      </div>
    </div>
  );
}
