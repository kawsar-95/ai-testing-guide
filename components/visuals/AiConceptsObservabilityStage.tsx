"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ERROR_TYPE, SPANS, SPAN_COUNT, TOTAL_MS, secText, spansAt, type SpanKind } from "@/lib/visuals/ai-concepts-observability";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 120 };
const STORE = { x: 690, y: 115, w: 52 };
const BAR_X = 230;
const BAR_W = 500;
const ROW_Y0 = 262;
const ROW_STEP = 34;
const ROW_H = 22;

const KIND_FILL: Record<SpanKind, string> = { agent: "#9dbde4", model: "#f0c460", tool: "#a9d08a" };

/** The trace of one agent run as a waterfall of spans, with a switch for the full trace or only the final answer. */
export function AiConceptsObservabilityStage({ step, reduced, onLive }: StageProps) {
  const [full, setFull] = useState(true);
  const count = spansAt(step, full);
  const failed = full && step >= 5;
  const showCause = full && step >= 6;

  const label = useBn(
    `Trace of one agent run: ${count} of ${SPAN_COUNT} spans`,
    `একটা এজেন্ট run-এর trace: ${SPAN_COUNT}টির মধ্যে ${count}টি span`,
  );
  const group = useBn("What is logged", "কী log হয়");
  const fullText = useBn("Full trace", "পুরো trace");
  const finalText = useBn("Final answer only", "শুধু শেষ উত্তর");

  const a = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b = [STORE.x - STORE.w - 10, STORE.y] as const;
  const path = linkPath(a, b, 0);
  const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 24];
  const scale = (ms: number) => Math.round((ms / TOTAL_MS) * BAR_W * 100) / 100;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={full && step <= 5} />
        <Tile x={STORE.x} y={STORE.y + STORE.w * 0.75} w={STORE.w * 1.55} active={full} />

        <Link id="obs-link" from={a} to={b} state={full ? "request" : "idle"} bend={0} />
        {!reduced && full ? <Traveller path={path} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={full ? `${count} / ${SPAN_COUNT} spans` : "answer only"} bn={full ? `${count} / ${SPAN_COUNT} span` : "শুধু উত্তর"} tone={full ? "green" : "paper"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={full && step <= 5} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="test-fixer agent" bn="test-fixer এজেন্ট" tone="green" />
        {showCause || !full ? <Pill className="dts-hop" x={LAPTOP.x} y={30} en="says “fixed”" bn="বলে “fixed”" /> : null}

        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone={failed ? "yellow" : "violet"} icon="db" dim={!full} active={full} lines={[<SvgT key="a" en="Trace" bn="Trace" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
        {failed ? <Pill className="dts-hop" x={STORE.x} y={STORE.y - STORE.w * 1.155 - 18} en={`error.type=${ERROR_TYPE}`} bn={`error.type=${ERROR_TYPE}`} /> : null}

        <text x={BAR_X} y={236} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="One agent run, one trace · bars show time" bn="একটা এজেন্ট run, একটা trace · বার মানে সময়" />
        </text>

        {failed ? <rect x={16} y={ROW_Y0 + 5 * ROW_STEP - ROW_H / 2 - 6} width={768} height={ROW_H + 12} rx={8} fill="#f6ddd0" /> : null}

        {SPANS.map((span, i) => {
          const y = ROW_Y0 + i * ROW_STEP;
          const seen = i < count;
          const latest = i === count - 1 && step <= 5;
          const bad = !!span.error;
          const x = BAR_X + scale(span.startMs);
          const w = Math.max(6, scale(span.durMs));
          return (
            <g key={span.id}>
              {seen ? (
                <>
                  <text x={30} y={y + 4} fontSize="12" fontWeight={i === 0 ? 800 : 600} fill="#1d1b18">
                    <SvgT en={span.name} bn={span.name} />
                  </text>
                  <rect x={x + 1.5} y={y - ROW_H / 2 + 2.5} width={w} height={ROW_H} rx={5} fill="#1d1b18" />
                  <rect x={x} y={y - ROW_H / 2} width={w} height={ROW_H} rx={5} fill={bad ? "#d0683a" : KIND_FILL[span.kind]} stroke="#1d1b18" strokeWidth={latest || bad ? 3 : 1.8} />
                  {i > 0 || step >= 6 ? (
                    <text x={x + w + 8} y={y + 4} fontSize="12" fontWeight="700" fill={bad ? "#a8503a" : "#34302b"}>
                      <SvgT en={secText(span.durMs)} bn={secText(span.durMs)} />
                    </text>
                  ) : null}
                  {bad ? (
                    <text x={x + w / 2} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                      ✗
                    </text>
                  ) : null}
                </>
              ) : (
                <rect x={BAR_X} y={y - ROW_H / 2} width={BAR_W} height={ROW_H} rx={5} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 5" />
              )}
            </g>
          );
        })}

        {/* The row that is missing: no model call after the failed tool span. */}
        {showCause ? (
          <g className="dts-hop">
            <rect x={BAR_X + scale(37200)} y={ROW_Y0 + 6 * ROW_STEP - ROW_H / 2} width={Math.round((BAR_W - scale(37200)) * 100) / 100} height={ROW_H} rx={5} fill="none" stroke="#d0683a" strokeWidth={2.5} strokeDasharray="4 4" />
            <text x={30} y={ROW_Y0 + 6 * ROW_STEP + 4} fontSize="12" fontWeight="700" fill="#a8503a">
              <SvgT en="chat <model> · none after the error" bn="chat <model> · error-এর পরে নেই" />
            </text>
          </g>
        ) : null}

        {!full ? (
          <g className="dts-hop">
            <Pill x={BAR_X + BAR_W / 2} y={ROW_Y0 + 2.5 * ROW_STEP} en="no spans logged · which step failed?" bn="কোনো span নেই · কোন ধাপ ব্যর্থ?" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={full} aria-label={fullText} onClick={() => { setFull(true); onLive(true); }}>
          <T en="Full trace" bn="পুরো trace" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!full} aria-label={finalText} onClick={() => { setFull(false); onLive(false); }}>
          <T en="Final answer only" bn="শুধু শেষ উত্তর" />
        </button>
      </div>
    </div>
  );
}
