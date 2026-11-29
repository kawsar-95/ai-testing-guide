"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_LIMIT, MIN_LIMIT, NO_LIMIT, DEFAULT_LIMIT, dollars, limitFromLive, sceneFor } from "@/lib/visuals/agent-loop-guard";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const AGENT = { x: 180, y: 190, w: 58 };
const TOOL = { x: 620, y: 190, w: 58 };
const CELLS = MAX_LIMIT;
const CELL_W = 27;
const CELL_GAP = 3;
const X0 = (800 - (CELLS * CELL_W + (CELLS - 1) * CELL_GAP)) / 2;
const CELL_Y = 356;
const CELL_H = 28;

/** The corners of a stop sign (an octagon) centred on (x, y). Rounded, so Node and the browser agree. */
function octagon(x: number, y: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    pts.push(`${(x + r * Math.cos(a)).toFixed(2)},${(y + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

/** A graph of a model node and a tool node in a cycle, a row of steps, and a recursion limit. */
export function AgentLoopGuardStage({ step, reduced, onLive }: StageProps) {
  const [slider, setSlider] = useState(DEFAULT_LIMIT);
  const scene = sceneFor(step, limitFromLive(slider));
  const free = scene.mode === "free";
  const recover = scene.mode === "recover";
  const agentActive = !scene.stopped && !recover && (step === 0 || step === 3 || free);
  const toolActive = !scene.stopped && !recover && (step === 1 || free);
  const looping = !reduced && !scene.stopped && !recover && step >= 1 && step !== 1;
  const unlimited = slider >= NO_LIMIT;

  const label = useBn(
    `Agent loop: ${scene.modelCalls} model calls, ${scene.toolCalls} tool calls, cost ${dollars(scene.costCents)}`,
    `এজেন্ট লুপ: ${scene.modelCalls}টি মডেল কল, ${scene.toolCalls}টি টুল কল, খরচ ${dollars(scene.costCents)}`,
  );
  const group = useBn("Recursion limit", "রিকার্শন সীমা");
  const sliderLabel = useBn("Recursion limit, 26 means none", "রিকার্শন সীমা, 26 মানে নেই");
  const sliderValue = useBn(unlimited ? "none" : `${slider}`, unlimited ? "নেই" : `${slider}`);

  const a1 = [AGENT.x + 70, AGENT.y + 15] as const;
  const b1 = [TOOL.x - 70, TOOL.y + 15] as const;
  const a2 = [TOOL.x - 70, TOOL.y - 15] as const;
  const b2 = [AGENT.x + 70, AGENT.y - 15] as const;
  const forwardPath = linkPath(a1, b1, 0.3);
  const returnPath = linkPath(a2, b2, 0.3);
  const returnState = !scene.routedBack ? "idle" : "response";

  const filled = free || scene.open ? CELLS : Math.min(scene.visits, CELLS);
  const stopCell = scene.limit !== null ? Math.min(scene.limit, CELLS) - 1 : -1;
  const stopX = X0 + stopCell * (CELL_W + CELL_GAP) + CELL_W / 2;
  const motion = reduced ? undefined : { transition: "fill 300ms ease" };

  const resultText = scene.toolResult === "error" ? { en: "error: timeout", bn: "error: timeout" } : { en: "result: empty", bn: "ফলাফল: খালি" };
  const agentNote =
    recover && step === 5
      ? { en: "tells the user: unable", bn: "জানায়: পারেনি" }
      : step === 3 || scene.open
        ? { en: "searches again", bn: "আবার খোঁজে" }
        : step === 0
          ? { en: "picks search", bn: "search বাছে" }
          : null;
  const legend = free || scene.open
    ? { en: "no limit: nothing ends the loop", bn: "সীমা নেই: লুপ থামানোর কিছু নেই" }
    : scene.stopped
      ? { en: `stopped at the limit · ${scene.limit} steps`, bn: `সীমায় থামল · ${scene.limit} ধাপ` }
      : { en: "each box is one step of the graph", bn: "প্রতিটি ঘর graph-এর একটা ধাপ" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={agentActive} />
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={toolActive} />

        <Link id="alg-link-call" from={a1} to={b1} state="request" bend={0.3} />
        <Link id="alg-link-back" from={a2} to={b2} state={returnState} bend={0.3} />
        {!reduced && (step === 0 || step === 1 || looping) ? <Traveller path={forwardPath} colour="#d0683a" /> : null}
        {!reduced && scene.routedBack && looping ? <Traveller path={returnPath} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={400} y={250} en="search(query)" bn="search(query)" />
        {scene.routedBack ? <Pill className="dts-hop" x={400} y={130} en={recover ? "→ handle_error" : "route_after_tools"} bn={recover ? "→ handle_error" : "route_after_tools"} tone="green" /> : null}

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="yellow" icon="server" active={agentActive} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="model call" bn="মডেল কল" />]} />
        <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en={`model calls · ${scene.modelCalls}${scene.open ? "+" : ""}`} bn={`মডেল কল · ${scene.modelCalls}${scene.open ? "+" : ""}`} />
        {agentNote ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + AGENT.w * 1.155 + 22} en={agentNote.en} bn={agentNote.bn} /> : null}

        <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone="blue" icon="globe" active={toolActive} dim={step === 0} lines={[<SvgT key="a" en="Tool" bn="টুল" />, <SvgT key="b" en="search" bn="search" />]} />
        <Pill className="dts-hop" x={TOOL.x} y={TOOL.y - TOOL.w * 1.155 - 18} en={`tool calls · ${scene.toolCalls}${scene.open ? "+" : ""}`} bn={`টুল কল · ${scene.toolCalls}${scene.open ? "+" : ""}`} />
        {scene.toolResult !== "none" ? <Pill className="dts-hop" x={TOOL.x} y={TOOL.y + TOOL.w * 1.155 + 22} en={resultText.en} bn={resultText.bn} /> : null}

        {/* The steps of the run, one box for each step of the graph. */}
        {Array.from({ length: CELLS }, (_, i) => {
          const x = X0 + i * (CELL_W + CELL_GAP);
          const on = i < filled;
          const isModel = i % 2 === 0;
          const last = i === stopCell && scene.stopped;
          return (
            <rect key={i} x={x} y={CELL_Y} width={CELL_W} height={CELL_H} rx={5} fill={on ? (isModel ? "#f0c460" : "#9dbde4") : "none"} stroke={last ? "#d0683a" : on ? "#46413b" : "#c6bbac"} strokeWidth={last ? 3 : 1.5} strokeDasharray={on ? undefined : "4 4"} style={motion} />
          );
        })}
        {scene.stopped && stopCell >= 0 ? (
          <g>
            <polygon points={octagon(stopX, 326, 19)} transform="translate(1.5 2.5)" fill="#1d1b18" />
            <polygon points={octagon(stopX, 326, 19)} fill="#d0683a" stroke="#1d1b18" strokeWidth="2" strokeLinejoin="round" />
            <text x={stopX} y={329} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fffaf2">
              <SvgT en="STOP" bn="থামো" />
            </text>
          </g>
        ) : null}
        {free || scene.open ? (
          <text x={X0 + CELLS * (CELL_W + CELL_GAP) - 2} y={CELL_Y - 8} textAnchor="end" fontSize="12" fontWeight="800" fill="#d0683a">
            <SvgT en={`${scene.visits}+ steps and counting →`} bn={`${scene.visits}+ ধাপ, চলছেই →`} />
          </text>
        ) : null}
        <text x={400} y={410} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={legend.en} bn={legend.bn} />
        </text>
        <Pill className="dts-hop" x={220} y={452} en={`cost · ${dollars(scene.costCents)}${scene.open ? "+" : ""} (example)`} bn={`খরচ · ${dollars(scene.costCents)}${scene.open ? "+" : ""} (উদাহরণ)`} tone={scene.open ? "paper" : "green"} />
        <Pill className="dts-hop" x={590} y={452} en={`limit · ${scene.limit === null ? "none" : scene.limit}`} bn={`সীমা · ${scene.limit === null ? "নেই" : scene.limit}`} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Recursion limit" bn="রিকার্শন সীমা" />
          </span>
          <input
            type="range"
            min={MIN_LIMIT}
            max={NO_LIMIT}
            step={1}
            value={slider}
            aria-label={sliderLabel}
            aria-valuetext={sliderValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSlider(v);
              onLive(v);
            }}
          />
          <strong>{unlimited ? <T en="none" bn="নেই" /> : slider}</strong>
        </label>
      </div>
    </div>
  );
}
