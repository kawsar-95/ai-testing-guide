"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_SIZE_INDEX,
  EXTRA_INDEXES,
  GRID_CELLS,
  MATCH_CELLS,
  SIZES,
  SLIDER_FIRST,
  SLIDER_LAST,
  formatCount,
  planFor,
  sizeForStep,
  updatesPerInsert,
} from "@/lib/visuals/indexes";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const COLS = 8;
const CELL = 20;
/** Top corner of the isometric grid of rows. */
const ORIGIN = { x: 274, y: 165 };
const LAPTOP = { x: 110, y: 395 };
const TREE_X = 620;
const INK = "#1d1b18";
const EDGE = "#46413b";
const LEVEL_Y = [180, 225, 270];
const LEVEL_X: readonly (readonly number[])[] = [[TREE_X], [TREE_X - 40, TREE_X + 40], [TREE_X - 60, TREE_X - 20, TREE_X + 20, TREE_X + 60]];
/** The node of each tree level that the lookup walks through. */
const PATH_NODE = [0, 0, 1];
const TO_TABLE = { from: [175, 350], to: [250, 290] } as const;
const TO_INDEX = { from: [190, 405], to: [585, 322] } as const;

/** A point of the row grid (local x, y) on the screen. */
function sp(lx: number, ly: number): [number, number] {
  return [ORIGIN.x + (lx - ly) * 0.866, ORIGIN.y + (lx + ly) * 0.5];
}

/** Bar length on a log scale, so 50 rows and 5 million rows both fit. */
function barWidth(count: number, max: number, full: number): number {
  return Math.max(6, (Math.log10(count + 1) / Math.log10(max + 1)) * full);
}

/** A small flat diamond: one node of the index tree. */
function Node({ x, y, on, reduced }: { x: number; y: number; on: boolean; reduced: boolean }) {
  return (
    <polygon
      points={`${x},${y - 9} ${x + 16},${y} ${x},${y + 9} ${x - 16},${y}`}
      fill={on ? "#cfe3b2" : "#e8f1fb"}
      stroke={on ? "#4f9a58" : EDGE}
      strokeWidth={on ? 2.6 : 1.8}
      strokeLinejoin="round"
      style={reduced ? undefined : { transition: "fill 300ms ease, stroke 300ms ease" }}
    />
  );
}

/** The table, the index, and the plans of the indexes visual. */
export function IndexesStage({ step, reduced, onLive }: StageProps) {
  const [position, setPosition] = useState(DEFAULT_SIZE_INDEX);
  const hasSlider = step >= SLIDER_FIRST && step <= SLIDER_LAST;
  const plan = planFor(sizeForStep(step, position));
  const maxPlan = planFor(SIZES[SIZES.length - 1]);
  const ariaLabel = useBn(`Lookup of student 42 in a table of ${formatCount(plan.rows)} rows`, `${formatCount(plan.rows)} রো-র টেবিলে স্টুডেন্ট 42-এর লুকআপ`);
  const sliderLabel = useBn("Rows in table", "টেবিলের রো");
  const controlsLabel = useBn("Table size", "টেবিলের সাইজ");

  const showTree = step >= 2 && step <= 3;
  const trans = reduced ? undefined : { transition: "fill 300ms ease, stroke 300ms ease" };
  const inserts = updatesPerInsert(1 + EXTRA_INDEXES);
  const rowX = (i: number) => 400 + (i - (inserts - 1) / 2) * 44;

  const cellStyle = (i: number): { fill: string; stroke: string; width: number; opacity: number } => {
    const match = MATCH_CELLS.includes(i);
    if (step === 0) return match ? { fill: "#e9a07c", stroke: "#d0683a", width: 2, opacity: 1 } : { fill: "#f4ece0", stroke: "#b9ad9c", width: 1, opacity: 1 };
    if (step === 1) return { fill: "#f0c460", stroke: match ? "#d0683a" : "#c99a2e", width: match ? 2.6 : 1, opacity: match ? 1 : 0.7 };
    if (step === 3) return match ? { fill: "#a9d08a", stroke: "#4f9a58", width: 2, opacity: 1 } : { fill: "#f4ece0", stroke: "#b9ad9c", width: 1, opacity: 1 };
    return { fill: "#f4ece0", stroke: "#b9ad9c", width: 1, opacity: 1 };
  };
  const centreOf = (i: number) => sp((i % COLS) * CELL + 9, Math.floor(i / COLS) * CELL + 9);

  return (
    <div>
      <svg role="img" aria-label={ariaLabel} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {step <= 3 ? (
          <g>
            <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step !== 2} />
            <Tile x={300} y={230} w={150} active={step <= 1} />
            {showTree ? <Tile x={TREE_X} y={235} w={150} active={step >= 2} /> : null}

            {step <= 1 ? <Link id="ix-link-table" from={TO_TABLE.from} to={TO_TABLE.to} state="request" /> : null}
            {step === 2 ? <Link id="ix-link-table" from={TO_TABLE.from} to={TO_TABLE.to} state="idle" /> : null}
            {step === 3 ? <Link id="ix-link-index" from={TO_INDEX.from} to={TO_INDEX.to} state="request" /> : null}
            {!reduced && step <= 1 ? <Traveller path={linkPath(TO_TABLE.from, TO_TABLE.to)} /> : null}
            {!reduced && step === 3 ? <Traveller path={linkPath(TO_INDEX.from, TO_INDEX.to)} /> : null}

            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step !== 2} />
            <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="student_id = 42" bn="student_id = 42" tone="green" />

            <g transform={`translate(${ORIGIN.x} ${ORIGIN.y}) matrix(0.866 0.5 -0.866 0.5 0 0)`}>
              <rect x="-6" y="-6" width={COLS * CELL + 8} height={5 * CELL + 8} fill="#fffaf2" stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />
              {Array.from({ length: GRID_CELLS }, (_, i) => {
                const c = cellStyle(i);
                return <rect key={i} x={(i % COLS) * CELL} y={Math.floor(i / COLS) * CELL} width={CELL - 2} height={CELL - 2} rx="2" fill={c.fill} fillOpacity={c.opacity} stroke={c.stroke} strokeWidth={c.width} style={trans} />;
              })}
            </g>

            {showTree ? (
              <g>
                {LEVEL_Y.slice(1).map((y, lv) => {
                  const level = lv + 1;
                  return LEVEL_X[level].map((x, k) => {
                    const parent = LEVEL_X[level - 1][level === 1 ? 0 : Math.floor(k / 2)];
                    const on = step === 3 && PATH_NODE[level] === k;
                    return <line key={`${level}-${k}`} x1={parent} y1={LEVEL_Y[level - 1] + 9} x2={x} y2={y - 9} stroke={on ? "#4f9a58" : EDGE} strokeWidth={on ? 2.6 : 1.4} opacity={on ? 1 : 0.55} />;
                  });
                })}
                {LEVEL_Y.map((y, level) => LEVEL_X[level].map((x, k) => <Node key={`n${level}-${k}`} x={x} y={y} on={step === 3 && PATH_NODE[level] === k} reduced={reduced} />))}
                {step === 3
                  ? MATCH_CELLS.map((cell) => {
                      const [cx, cy] = centreOf(cell);
                      return <line key={cell} x1={TREE_X + 20} y1={LEVEL_Y[2] + 4} x2={cx + 4} y2={cy} stroke="#4f9a58" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.8" />;
                    })
                  : null}
              </g>
            ) : null}

            <Pill x={300} y={128} en={`enrollments · ${formatCount(plan.rows)}`} bn={`enrollments · ${formatCount(plan.rows)}`} />
            {step === 0 ? <Pill className="dts-hop" x={345} y={338} en={`${plan.returned} rows match`} bn={`${plan.returned}টি রো মেলে`} tone="green" /> : null}
            {step === 1 ? <Pill className="dts-hop" x={345} y={338} en={`${formatCount(plan.scanChecked)} rows checked`} bn={`${formatCount(plan.scanChecked)} রো চেক`} /> : null}
            {step === 2 ? <Pill className="dts-hop" x={TREE_X} y={128} en="CREATE INDEX" bn="CREATE INDEX" tone="green" /> : null}
            {showTree ? <Pill x={TREE_X} y={345} en="index (B-tree)" bn="ইনডেক্স (B-tree)" /> : null}
            {step === 3 ? <Pill className="dts-hop" x={TREE_X} y={128} en={`${plan.levels} levels`} bn={`${plan.levels}টি স্তর`} tone="green" /> : null}
            {step === 3 ? <Pill className="dts-hop" x={345} y={338} en={`${plan.levels} + ${plan.returned} = ${plan.indexChecked} checked`} bn={`${plan.levels} + ${plan.returned} = ${plan.indexChecked} চেক`} tone="green" /> : null}
          </g>
        ) : null}

        {step === 4 ? (
          <g>
            <Tile x={400} y={265} w={330} />
            <Pill x={400} y={92} en={`${formatCount(plan.rows)} rows · log scale`} bn={`${formatCount(plan.rows)} রো · log স্কেল`} />
            <Pill x={270} y={170} en="Seq Scan" bn="Seq Scan" />
            <rect x="222" y="195" width={barWidth(plan.scanChecked, maxPlan.scanChecked, 360)} height="26" rx="5" fill="#f0c460" stroke={EDGE} strokeWidth="2" style={trans} />
            <Pill x={222 + barWidth(plan.scanChecked, maxPlan.scanChecked, 360) + 52} y={208} en={formatCount(plan.scanChecked)} bn={formatCount(plan.scanChecked)} />
            <Pill x={274} y={290} en="Index Scan" bn="Index Scan" tone="green" />
            <rect x="222" y="315" width={barWidth(plan.indexChecked, maxPlan.scanChecked, 360)} height="26" rx="5" fill="#a9d08a" stroke={EDGE} strokeWidth="2" style={trans} />
            <Pill x={222 + barWidth(plan.indexChecked, maxPlan.scanChecked, 360) + 40} y={328} en={formatCount(plan.indexChecked)} bn={formatCount(plan.indexChecked)} tone="green" />
          </g>
        ) : null}

        {step === 5 ? (
          <g>
            <Tile x={400} y={250} w={330} active />
            <Pill className="dts-hop" x={400} y={60} en="+ 1 new row" bn="+ ১টি নতুন রো" tone="green" />
            <path d="M400 85 L400 150" stroke="#d0683a" strokeWidth="3" strokeLinecap="round" fill="none" markerEnd="url(#dts-arrow-rust)" />
            {Array.from({ length: inserts }, (_, i) => (
              <IsoCube key={i} x={rowX(i)} y={250} w={19} tone={i === 0 ? "yellow" : i === 1 ? "blue" : "violet"} lines={[]} active />
            ))}
            <Pill x={rowX(0)} y={305} en="table" bn="টেবিল" />
            <Pill x={(rowX(1) + rowX(inserts - 1)) / 2} y={340} en={`index × ${1 + EXTRA_INDEXES}`} bn={`ইনডেক্স × ${1 + EXTRA_INDEXES}`} />
            <Pill className="dts-hop" x={400} y={420} en={`${inserts} updates`} bn={`${inserts}টি আপডেট`} />
          </g>
        ) : null}

        {step === 6 ? (
          <g fontFamily="ui-monospace, monospace">
            <Tile x={400} y={165} w={220} />
            <Tile x={400} y={355} w={220} active />
            <rect x="231.5" y="123.5" width="344" height="84" rx="10" fill={INK} />
            <rect x="228" y="120" width="344" height="84" rx="10" fill="#fffaf2" stroke={INK} strokeWidth="2" />
            <text x="246" y="153" fontSize="13" fontWeight={700} fill="#8a5f0a">
              <SvgT en="Seq Scan on enrollments" bn="Seq Scan on enrollments" />
            </text>
            <text x="246" y="179" fontSize="12" fill="#34302b">
              <SvgT en="Filter: (student_id = 42)" bn="Filter: (student_id = 42)" />
            </text>
            <rect x="231.5" y="313.5" width="344" height="84" rx="10" fill={INK} />
            <rect x="228" y="310" width="344" height="84" rx="10" fill="#cfe3b2" stroke={INK} strokeWidth="2" />
            <text x="246" y="343" fontSize="13" fontWeight={700} fill="#2f6b38">
              <SvgT en="Index Scan on enrollments" bn="Index Scan on enrollments" />
            </text>
            <text x="246" y="369" fontSize="12" fill="#34302b">
              <SvgT en="Index Cond: (student_id = 42)" bn="Index Cond: (student_id = 42)" />
            </text>
            <Pill x={400} y={62} en="EXPLAIN" bn="EXPLAIN" />
          </g>
        ) : null}
      </svg>

      {hasSlider ? (
        <div className="dts-controls" role="group" aria-label={controlsLabel}>
          <label className="flex w-full flex-col gap-1 text-sm text-[var(--text-dim)]">
            <span>
              <T en="Rows in table" bn="টেবিলের রো" />: <strong className="text-[var(--text)]">{formatCount(SIZES[position])}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={SIZES.length - 1}
              step={1}
              value={position}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setPosition(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
