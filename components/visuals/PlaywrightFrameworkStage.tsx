"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_RETRIES, MAX_RETRIES, PASS_ON_RUN, clampRetries, hasTrace, resultFor, runOutcome, runsShown, runsUsed, verdictVisible, type Result } from "@/lib/visuals/playwright-framework";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const TEST = { x: 190, y: 205, w: 56 };
const TRACE = { x: 390, y: 420, w: 40 };
const LAPTOP = { x: 105, y: 385 };
const RES_X = 620;
const RES_W = 44;
const RESULTS: readonly { id: Result; y: number; tone: Tone; en: string; bn: string; noteEn: string; noteBn: string }[] = [
  { id: "passed", y: 150, tone: "green", en: "Passed", bn: "Passed", noteEn: "first run", noteBn: "প্রথম রানেই" },
  { id: "flaky", y: 270, tone: "yellow", en: "Flaky", bn: "Flaky", noteEn: "after a retry", noteBn: "রিট্রাইয়ের পর" },
  { id: "failed", y: 390, tone: "violet", en: "Failed", bn: "Failed", noteEn: "all runs fail", noteBn: "সব রান ব্যর্থ" },
];
const CELLS = [
  { en: "Run 1", bn: "রান 1" },
  { en: "Retry 1", bn: "রিট্রাই 1" },
  { en: "Retry 2", bn: "রিট্রাই 2" },
  { en: "Retry 3", bn: "রিট্রাই 3" },
] as const;
const CELL_X0 = 40;
const CELL_W = 100;
const CELL_GAP = 20;

function mid(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((a[0] + 2 * cx + b[0]) / 4), Math.round((a[1] + 2 * cy + b[1]) / 4)];
}

/** One failing test, the runs it gets, and the group it lands in. The slider sets the retries. */
export function PlaywrightFrameworkStage({ step, reduced, onLive }: StageProps) {
  const [retries, setRetries] = useState(DEFAULT_RETRIES);
  const shown = runsShown(step, retries);
  const used = runsUsed(retries);
  const known = verdictVisible(step);
  const result = resultFor(retries);
  const trace = hasTrace(retries);
  const traceOn = step >= 2 && trace;
  const opening = step >= 5;
  const failing = result === "failed";

  const label = useBn(
    `Test with ${retries} retries: ${known ? result : "running"}`,
    `${retries}টি রিট্রাইয়ে টেস্ট: ${known ? result : "চলছে"}`,
  );
  const group = useBn("Retries", "রিট্রাই");
  const sliderLabel = useBn("Retries allowed", "অনুমোদিত রিট্রাই");

  const a: readonly [number, number] = [TEST.x + TEST.w + 10, TEST.y];
  const links = RESULTS.map((r) => {
    const b: readonly [number, number] = [RES_X - RES_W - 10, r.y];
    return { r, b, path: linkPath(a, b, 0.08), m: mid(a, b, 0.08) };
  });
  const la: readonly [number, number] = [LAPTOP.x + 92, LAPTOP.y + 4];
  const lb: readonly [number, number] = [TRACE.x - TRACE.w - 10, TRACE.y];
  const lpath = linkPath(la, lb, 0);

  const runCount = `${used} runs`;
  const flakyMid = `passes on run ${PASS_ON_RUN}`;
  const failedMid = `${used} runs, all fail`;
  const triageEn = result === "flaky" ? "find the cause" : "app or automation?";
  const triageBn = result === "flaky" ? "কারণ খুঁজুন" : "অ্যাপ নাকি অটোমেশন?";
  const testLine = `retries · ${retries}`;
  const testLineBn = `রিট্রাই · ${retries}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={TEST.x} y={TEST.y + TEST.w * 0.75} w={TEST.w * 1.55} active={step < 3} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={opening} />
        <Tile x={TRACE.x} y={TRACE.y + TRACE.w * 0.75} w={TRACE.w * 1.55} active={opening && trace} />
        {RESULTS.map((r) => (
          <Tile key={r.id} x={RES_X} y={r.y + RES_W * 0.75} w={RES_W * 1.55} active={known && r.id === result} />
        ))}

        {/* The runs, one cell each. */}
        {CELLS.map((c, i) => {
          const x = CELL_X0 + i * (CELL_W + CELL_GAP);
          const allowed = i <= retries;
          const happened = i < shown;
          const pending = happened && step === 0 && i === 0;
          const out = runOutcome(i);
          const fill = !happened ? "none" : pending ? "#e0b040" : out === "pass" ? "#4f9a58" : "#d0683a";
          const glyph = !happened ? "" : pending ? " …" : out === "pass" ? " ✓" : " ✗";
          return (
            <g key={c.en} opacity={allowed ? 1 : 0.4}>
              <rect x={x} y={36} width={CELL_W} height={40} rx={8} fill={fill} stroke={happened ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={happened ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={x + CELL_W / 2} y={61} textAnchor="middle" fontSize="13" fontWeight="800" fill={happened ? "#fffaf2" : "#34302b"}>
                <SvgT en={`${c.en}${glyph}`} bn={`${c.bn}${glyph}`} />
              </text>
            </g>
          );
        })}
        {step >= 1 && shown >= 1 && retries >= 1 ? <Pill className="dts-hop" x={85} y={100} en="new worker" bn="নতুন ওয়ার্কার" /> : null}
        {step >= 2 && retries === 0 ? <Pill className="dts-hop" x={210} y={100} en="no retry" bn="রিট্রাই নেই" /> : null}
        {traceOn ? <Pill className="dts-hop" x={210} y={100} en="trace on" bn="ট্রেস চালু" tone="green" /> : null}

        {/* The test and the three groups. */}
        {links.map(({ r, b, path, m }) => {
          const active = known && r.id === result;
          const state = active ? (failing ? "request" : "response") : "idle";
          const text = r.id === "flaky" ? flakyMid : r.id === "failed" ? failedMid : runCount;
          const textBn = r.id === "flaky" ? `Run ${PASS_ON_RUN}-এ পাস` : r.id === "failed" ? `${used}টি রান, সব ব্যর্থ` : runCount;
          return (
            <g key={r.id}>
              <Link id={`pw-link-${r.id}`} from={a} to={b} state={state} bend={0.08} />
              {active && !reduced ? <Traveller path={path} colour={failing ? "#d0683a" : "#4f9a58"} /> : null}
              {active ? <Pill className="dts-hop" x={m[0]} y={m[1]} en={text} bn={textBn} tone={failing ? "paper" : "green"} /> : null}
            </g>
          );
        })}

        <IsoCube x={TEST.x} y={TEST.y} w={TEST.w} tone="blue" icon="steps" active={step < 3} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en={testLine} bn={testLineBn} />]} />

        {RESULTS.map((r) => {
          const hit = known && r.id === result;
          return (
            <g key={r.id}>
              <IsoCube x={RES_X} y={r.y} w={RES_W} tone={r.tone} icon={r.id === "passed" ? "tick" : r.id === "flaky" ? "change" : "plus"} active={hit} dim={known ? !hit : step < 4} lines={[<SvgT key="a" en={r.en} bn={r.bn} />]} />
              {step >= 4 ? <Pill className="dts-hop" x={735} y={r.y} en={r.noteEn} bn={r.noteBn} tone={hit ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {/* The tester and the trace. */}
        <Link id="pw-link-trace" from={la} to={lb} state={opening && trace ? "request" : "idle"} bend={0} />
        {opening && trace && !reduced ? <Traveller path={lpath} colour="#d0683a" /> : null}
        {opening ? <Pill className="dts-hop" x={(la[0] + lb[0]) / 2} y={(la[1] + lb[1]) / 2 - 22} en="show-trace" bn="show-trace" /> : null}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={opening} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester" bn="টেস্টার" tone="green" />
        {step >= 6 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 108} en={triageEn} bn={triageBn} tone="green" /> : null}

        <IsoCube x={TRACE.x} y={TRACE.y} w={TRACE.w} tone="blue" icon="download" dim={!traceOn} lines={[<SvgT key="a" en="Trace" bn="ট্রেস" />]} />
        {opening && trace ? <Pill className="dts-hop" x={TRACE.x} y={TRACE.y - TRACE.w * 1.155 - 22} en="Errors · Network" bn="Errors · Network" /> : null}
        {opening && !trace ? <Pill className="dts-hop" x={TRACE.x} y={TRACE.y - TRACE.w * 1.155 - 22} en="no trace yet" bn="এখনও ট্রেস নেই" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Retries" bn="রিট্রাই" />
          <input
            type="range"
            min={0}
            max={MAX_RETRIES}
            step={1}
            value={retries}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampRetries(Number(e.target.value));
              setRetries(v);
              onLive(v);
            }}
          />
          <strong>{retries}</strong>
        </label>
      </div>
    </div>
  );
}
