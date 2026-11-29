"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  coveragePct,
  executableCount,
  executed,
  executedCount,
  maxTests,
  newlyExecuted,
  programFor,
  testsFor,
  type LiveTests,
} from "@/lib/visuals/white-box-coverage";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CARD = { x: 30, y: 30, w: 450, h: 440 };
const ROW = { x: 52, w: 406, h: 34 };
const CUBE = { x: 650, y: 120, w: 52 };
const BAR = { x: 565, y: 328, w: 170, h: 22 };
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Where the rows of each program start and how far apart they are. */
const LAYOUT = { findSqrt: { top: 130, gap: 80 }, voter: { top: 92, gap: 46 }, division: { top: 190, gap: 0 } } as const;

/** The code card, the statement coverage bar and the queue of tests. */
export function WhiteBoxCoverageStage({ step, reduced, onLive }: StageProps) {
  const [mine, setMine] = useState<LiveTests | null>(null);
  const program = programFor(step);
  const max = maxTests(step);
  const tests = testsFor(step, mine);
  const done = executed(program, tests);
  const fresh = newlyExecuted(program, tests);
  const total = executableCount(program);
  const count = executedCount(program, tests);
  const pct = coveragePct(program, tests);
  const showMissed = tests > 0 && !(step === 1 && tests === 1);
  const layout = LAYOUT[program.id];
  const cellW = (BAR.w - 3 * (total - 1)) / total;

  const label = useBn(
    `Statement coverage of ${program.header.en}: ${count} of ${total} statements run, ${pct}%`,
    `${program.header.bn}-এর স্টেটমেন্ট কভারেজ: ${total}টির মধ্যে ${count}টি চলেছে, ${pct}%`,
  );
  const group = useBn("Tests", "টেস্ট");
  const sliderLabel = useBn("Tests run", "চালানো টেস্ট");
  const sliderText = useBn(`${tests} of ${max} tests run`, `${max}টির মধ্যে ${tests}টি টেস্ট চালানো হয়েছে`);

  const from: readonly [number, number] = [CUBE.x - CUBE.w - 8, CUBE.y];
  const to: readonly [number, number] = [CARD.x + CARD.w + 12, CUBE.y];
  const path = linkPath(from, to, 0);
  const columns = program.tests.length > 1 ? [590, 710] : [650];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* the code card: a slab with a thick edge */}
        <rect x={CARD.x + 3} y={CARD.y + 14} width={CARD.w} height={CARD.h} rx="16" fill="#1d1b18" opacity="0.18" />
        <rect x={CARD.x} y={CARD.y + 10} width={CARD.w} height={CARD.h} rx="16" fill="#e3d8c8" stroke="#46413b" strokeWidth="2" />
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx="16" fill="#f4ece0" stroke="#46413b" strokeWidth="2.2" />
        <Pill x={CARD.x + CARD.w / 2} y={CARD.y + 28} en={program.header.en} bn={program.header.bn} tone="green" />

        {program.statements.map((s, i) => {
          const y = layout.top + i * layout.gap;
          const lit = done.includes(i);
          const missed = showMissed && !lit;
          const isNew = fresh.includes(i);
          const cx = ROW.x + 22;
          return (
            <g key={i}>
              <rect x={ROW.x + 2.5} y={y + 4} width={ROW.w} height={ROW.h} rx="8" fill="#1d1b18" opacity="0.18" />
              <rect
                x={ROW.x}
                y={y}
                width={ROW.w}
                height={ROW.h}
                rx="8"
                fill={lit ? "#cfe3b2" : "#fffaf2"}
                stroke={missed ? "#d0683a" : "#46413b"}
                strokeWidth={missed ? 2.6 : isNew ? 3.2 : 2}
                strokeDasharray={missed ? "6 4" : undefined}
              />
              <circle cx={cx} cy={y + ROW.h / 2} r="10" fill="#fffaf2" stroke="#46413b" strokeWidth="1.5" />
              <text x={cx} y={y + ROW.h / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
                {i + 1}
              </text>
              <text x={ROW.x + 46 + s.depth * 14} y={y + ROW.h / 2 + 4} fontSize="12" fontFamily={MONO} fill="#1d1b18">
                <SvgT en={s.code} bn={s.code} />
              </text>
              {lit ? <Glyph name="tick" x={ROW.x + ROW.w - 22} y={y + ROW.h / 2} size={18} colour="#4f9a58" /> : null}
              {missed && program.id === "findSqrt" ? <Pill x={ROW.x + ROW.w - 56} y={y + ROW.h / 2} en="not run" bn="চলেনি" /> : null}
            </g>
          );
        })}

        {program.id === "division" && tests > 0 ? (
          <g>
            <Pill x={CARD.x + CARD.w / 2} y={layout.top + 90} en="bug only when y = 0" bn="বাগ শুধু y = 0 হলে" />
            <Pill x={CARD.x + CARD.w / 2} y={layout.top + 128} en="this test never sees it" bn="এই টেস্ট তা দেখে না" />
          </g>
        ) : null}

        {/* the test runner */}
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active={tests > 0} />
        <Link id="wbc-link" from={from} to={to} state={tests > 0 ? "request" : "idle"} />
        {!reduced && tests > 0 ? <Traveller path={path} colour="#d0683a" /> : null}
        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="blue" icon="play" active={tests > 0} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en="runner" bn="রানার" />]} />

        {/* the coverage bar */}
        <Pill x={650} y={238} en="Statements run" bn="চালানো স্টেটমেন্ট" />
        <Tile x={650} y={335} w={125} active={pct === 100} />
        <text x={650} y={316} textAnchor="middle" fontSize="30" fontWeight="800" fill="#1d1b18">
          {pct}%
        </text>
        <rect x={BAR.x + 2} y={BAR.y + 4} width={BAR.w} height={BAR.h} rx="6" fill="#1d1b18" opacity="0.18" />
        <rect x={BAR.x - 4} y={BAR.y - 4} width={BAR.w + 8} height={BAR.h + 8} rx="9" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
        {program.statements.map((_, i) => {
          const lit = done.includes(i);
          return <rect key={i} x={BAR.x + i * (cellW + 3)} y={BAR.y} width={cellW} height={BAR.h} rx="3" fill={lit ? "#4f9a58" : "#e3d8c8"} stroke="#46413b" strokeWidth="1" />;
        })}
        <text x={650} y={380} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
          {count} / {total}
        </text>

        {/* the queue of tests */}
        <Pill x={650} y={412} en="Test queue" bn="টেস্ট কিউ" />
        {program.tests.map((t, i) => {
          const ran = i < tests;
          const col = columns[i % columns.length];
          const row = Math.floor(i / columns.length);
          return (
            <g key={t.label} opacity={ran ? 1 : 0.55}>
              <Pill x={col} y={446 + row * 34} en={t.label} bn={t.label} tone={ran ? "green" : "paper"} />
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Tests run" bn="চালানো টেস্ট" />
          </span>
          <input
            type="range"
            min={0}
            max={max}
            step={1}
            value={tests}
            aria-label={sliderLabel}
            aria-valuetext={sliderText}
            onChange={(e) => {
              const value: LiveTests = { step, tests: Number(e.target.value) };
              setMine(value);
              onLive(value);
            }}
          />
          <span>
            {tests} / {max}
          </span>
        </label>
      </div>
    </div>
  );
}
