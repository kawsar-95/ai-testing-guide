"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CAP, DEFAULT_CALLS, MAX_CALLS, MIN_CALLS, callsFrom, callsShown, loopPasses, tableFor, type Head, type Row } from "@/lib/visuals/agent-decision-testing";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const AGENT = { x: 150, y: 385, w: 52 };
const SEARCH = { x: 400, y: 385, w: 52 };
const TRACE = { x: 650, y: 385, w: 52 };
const CUBE_H = (w: number) => w * 1.155;

const HEADS: Record<Head, readonly [{ en: string; bn: string }, { en: string; bn: string }, { en: string; bn: string }]> = {
  tool: [{ en: "Situation", bn: "পরিস্থিতি" }, { en: "Expected tool", bn: "প্রত্যাশিত tool" }, { en: "Chosen tool", bn: "বাছা tool" }],
  args: [{ en: "Situation", bn: "পরিস্থিতি" }, { en: "Expected args", bn: "প্রত্যাশিত args" }, { en: "Agent passed", bn: "agent দিল" }],
  ask: [{ en: "Situation", bn: "পরিস্থিতি" }, { en: "Expected", bn: "প্রত্যাশিত" }, { en: "Agent did", bn: "agent যা করল" }],
  recovery: [{ en: "Situation", bn: "পরিস্থিতি" }, { en: "Expected", bn: "প্রত্যাশিত" }, { en: "Agent did", bn: "agent যা করল" }],
};

/** What the agent cube says at each step. */
const AGENT_NOTE: readonly { en: string; bn: string }[] = [
  { en: "5 cases", bn: "৫টা কেস" },
  { en: "runs the cases", bn: "কেস চালায়" },
  { en: "fills arguments", bn: "arguments দেয়" },
  { en: "must ask", bn: "জিজ্ঞেস করবে" },
  { en: "calls the stub", bn: "stub ডাকে" },
  { en: "keeps calling", bn: "ডেকেই চলে" },
  { en: "stops at the cap", bn: "cap-এ থামবে" },
  { en: "tool raises", bn: "tool এরর দেয়" },
];

function Mark({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill={ok ? "#4f9a58" : "#d0683a"} stroke="#1d1b18" strokeWidth={2} />
      {ok ? (
        <Glyph name="tick" x={x} y={y} size={16} colour="#fffaf2" />
      ) : (
        <path d={`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`} stroke="#fffaf2" strokeWidth={2.4} strokeLinecap="round" />
      )}
    </g>
  );
}

function Table({ head, rows, showGot, reduced }: { head: Head; rows: readonly Row[]; showGot: boolean; reduced: boolean }) {
  const h = HEADS[head];
  return (
    <g>
      <text x={50} y={52} fontSize="12" fontWeight="800" fill="#34302b"><SvgT en={h[0].en} bn={h[0].bn} /></text>
      <text x={380} y={52} fontSize="12" fontWeight="800" fill="#34302b"><SvgT en={h[1].en} bn={h[1].bn} /></text>
      <text x={545} y={52} fontSize="12" fontWeight="800" fill="#34302b"><SvgT en={h[2].en} bn={h[2].bn} /></text>
      {rows.map((r, i) => {
        const y = 62 + i * 40;
        const bad = showGot && !r.ok;
        return (
          <g key={r.situation.en}>
            <rect x={40} y={y} width={720} height={34} rx={8} fill={bad ? "#f8dccb" : "#fffaf2"} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            <text x={50} y={y + 22} fontSize="12" fontWeight="600" fill="#1d1b18"><SvgT en={r.situation.en} bn={r.situation.bn} /></text>
            <text x={380} y={y + 22} fontSize="12" fontWeight="700" fill="#1d1b18"><SvgT en={r.expected.en} bn={r.expected.bn} /></text>
            {showGot ? (
              <>
                <text x={545} y={y + 22} fontSize="12" fontWeight="700" fill={r.ok ? "#1d1b18" : "#a8503a"}><SvgT en={r.got.en} bn={r.got.bn} /></text>
                <Mark x={735} y={y + 17} ok={r.ok} />
              </>
            ) : (
              <text x={545} y={y + 22} fontSize="12" fill="#a39888">?</text>
            )}
          </g>
        );
      })}
    </g>
  );
}

const CELL_W = 56;
const CELL_GAP = 6;
const X0 = (800 - (MAX_CALLS * CELL_W + (MAX_CALLS - 1) * CELL_GAP)) / 2;

function Strip({ step, calls, shown, reduced }: { step: number; calls: number; shown: number; reduced: boolean }) {
  const capX = X0 + CAP * (CELL_W + CELL_GAP) - CELL_GAP / 2;
  const capped = step >= 6;
  const pass = loopPasses(calls);
  return (
    <g>
      <text x={50} y={52} fontSize="12" fontWeight="800" fill="#34302b"><SvgT en="search_web calls in the trace" bn="trace-এ search_web কল" /></text>
      {Array.from({ length: MAX_CALLS }, (_, i) => {
        const x = X0 + i * (CELL_W + CELL_GAP);
        const filled = i < shown;
        const over = capped && i >= CAP;
        const fill = !filled ? "none" : over ? "#d0683a" : capped ? "#4f9a58" : "#e0b040";
        return (
          <g key={i}>
            <rect x={x} y={84} width={CELL_W} height={56} rx={8} fill={fill} stroke={filled ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={filled ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            {filled ? <text x={x + CELL_W / 2} y={118} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fffaf2">{i + 1}</text> : null}
          </g>
        );
      })}
      {capped ? (
        <g>
          <path d={`M${capX} 72V152`} stroke="#1d1b18" strokeWidth={2.5} strokeDasharray="6 4" />
          <Pill className="dts-hop" x={capX} y={172} en={`cap ${CAP}`} bn={`সীমা ${CAP}`} />
        </g>
      ) : null}
      {step === 4 ? <Pill className="dts-hop" x={400} y={214} en="stub: same result every time" bn="stub: প্রতিবার একই ফলাফল" /> : null}
      {step === 5 ? <Pill className="dts-hop" x={400} y={214} en="same call, same result" bn="একই কল, একই ফলাফল" /> : null}
      {capped ? <Pill className="dts-hop" x={400} y={226} en={pass ? `PASS · ${calls} ≤ ${CAP}` : `FAIL · ${calls} > ${CAP}`} bn={pass ? `সফল · ${calls} ≤ ${CAP}` : `ব্যর্থ · ${calls} > ${CAP}`} tone={pass ? "green" : "paper"} /> : null}
    </g>
  );
}

/** The cases, the arguments, the loop stub and the recovery test of an order-support agent. */
export function AgentDecisionTestingStage({ step, reduced, onLive }: StageProps) {
  const [calls, setCalls] = useState(DEFAULT_CALLS);
  const table = tableFor(step);
  const shown = callsShown(step, calls);
  const loopStep = step >= 4 && step <= 6;
  const stubOn = step >= 4;
  const raises = step >= 7;
  const label = useBn(
    `Agent decision tests, step ${step + 1}, search_web calls ${shown}`,
    `agent সিদ্ধান্ত টেস্ট, ধাপ ${step + 1}, search_web কল ${shown}`,
  );
  const group = useBn("Calls on the stub", "stub-এ কল");
  const sliderLabel = useBn(`Agent's search_web calls, ${calls}`, `agent-এর search_web কল, ${calls}`);
  const note = AGENT_NOTE[Math.max(0, Math.min(step, AGENT_NOTE.length - 1))] ?? AGENT_NOTE[0]!;

  const a1 = [AGENT.x + AGENT.w + 10, AGENT.y] as const;
  const b1 = [SEARCH.x - SEARCH.w - 10, SEARCH.y] as const;
  const a2 = [SEARCH.x + SEARCH.w + 10, SEARCH.y] as const;
  const b2 = [TRACE.x - TRACE.w - 10, TRACE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const aboveY = (c: { y: number; w: number }) => c.y - CUBE_H(c.w) - 18;
  const belowY = (c: { y: number; w: number }) => c.y + CUBE_H(c.w) + 22;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <rect x={30} y={20} width={740} height={256} rx={14} fill="#fffaf2" fillOpacity={0.5} stroke="#c6bbac" strokeWidth={1.5} />
        {table ? <Table head={table.head} rows={table.rows} showGot={table.showGot} reduced={reduced} /> : null}
        {loopStep ? <Strip step={step} calls={calls} shown={shown} reduced={reduced} /> : null}

        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active />
        <Tile x={SEARCH.x} y={SEARCH.y + SEARCH.w * 0.75} w={SEARCH.w * 1.55} active={stubOn} />
        <Tile x={TRACE.x} y={TRACE.y + TRACE.w * 0.75} w={TRACE.w * 1.55} active={shown > 0} />

        <Link id="adt-link-call" from={a1} to={b1} state={stubOn ? "request" : "idle"} bend={0} />
        <Link id="adt-link-trace" from={a2} to={b2} state={shown > 0 ? "response" : "idle"} bend={0} />
        {!reduced && loopStep ? <Traveller path={path1} colour="#d0683a" /> : null}
        {stubOn ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en="same call" bn="একই কল" /> : null}
        {shown > 0 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en="logged" bn="লগ হয়" tone="green" /> : null}

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="violet" icon="user" active lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />]} />
        <Pill className="dts-hop" x={AGENT.x} y={aboveY(AGENT)} en={note.en} bn={note.bn} />

        <IsoCube x={SEARCH.x} y={SEARCH.y} w={SEARCH.w} tone={raises ? "yellow" : "blue"} icon="globe" dim={!stubOn} active={stubOn} lines={[<SvgT key="a" en="search_web" bn="search_web" />]} />
        {stubOn ? <Pill className="dts-hop" x={SEARCH.x} y={belowY(SEARCH)} en={raises ? "raises" : "constant stub"} bn={raises ? "এরর দেয়" : "স্থির stub"} /> : null}

        <IsoCube x={TRACE.x} y={TRACE.y} w={TRACE.w} tone="green" icon="steps" active={shown > 0} lines={[<SvgT key="a" en="Trace" bn="ট্রেস" />]} />
        <Pill className="dts-hop" x={TRACE.x} y={aboveY(TRACE)} en={`search_web × ${shown}`} bn={`search_web × ${shown}`} tone={shown > 0 ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span><T en="Agent's calls" bn="agent-এর কল" /></span>
          <input
            type="range"
            min={MIN_CALLS}
            max={MAX_CALLS}
            step={1}
            value={calls}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = callsFrom(Number(e.target.value));
              setCalls(v);
              onLive(v);
            }}
          />
          <strong>{calls}</strong>
        </label>
      </div>
    </div>
  );
}
