"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUDGET_CALLS, CALL_S, callCount, callsOf, edgesFor, kindAt, totalSeconds, windowText, type Kind, type NodeId } from "@/lib/visuals/agent-orchestration";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; note: "above" | "below" | "right" };

const POS: Record<NodeId, Place> = {
  laptop: { x: 95, y: 205, w: 90, tone: "green", note: "above" },
  hub: { x: 320, y: 205, w: 56, tone: "yellow", note: "below" },
  A: { x: 470, y: 90, w: 42, tone: "blue", note: "above" },
  B: { x: 600, y: 200, w: 42, tone: "violet", note: "right" },
  C: { x: 730, y: 310, w: 42, tone: "green", note: "below" },
};
const WORKERS: readonly ("A" | "B" | "C")[] = ["A", "B", "C"];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Where an arrow starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: NodeId): readonly [number, number] {
  const c = POS[id];
  const t = POS[toward];
  const dx = t.x - c.x;
  const dy = t.y - c.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const r = id === "laptop" ? 92 : c.w + 10 + (6 * Math.abs(dy)) / len;
  return [r2(c.x + (dx / len) * r), r2(c.y + (dy / len) * r)];
}

/** The middle of the curve that linkPath draws. */
function middle(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [r2((a[0] + 2 * cx + b[0]) / 4), r2((a[1] + 2 * cy + b[1]) / 4)];
}

const ROLE: Record<Kind, Record<"A" | "B" | "C", Text | null>> = {
  single: { A: { en: "one call", bn: "একটা কল" }, B: null, C: null },
  chain: { A: { en: "step 1", bn: "ধাপ 1" }, B: { en: "step 2", bn: "ধাপ 2" }, C: { en: "step 3", bn: "ধাপ 3" } },
  routing: { A: { en: "refund", bn: "রিফান্ড" }, B: { en: "support", bn: "সাপোর্ট" }, C: { en: "other", bn: "অন্যান্য" } },
  parallel: { A: { en: "part 1", bn: "অংশ 1" }, B: { en: "part 2", bn: "অংশ 2" }, C: { en: "part 3", bn: "অংশ 3" } },
  orchestrator: { A: { en: "tests", bn: "টেস্ট" }, B: { en: "P1 bugs", bn: "P1 বাগ" }, C: { en: "p95", bn: "p95" } },
  evaluator: { A: { en: "writer", bn: "লেখক" }, B: { en: "checker", bn: "যাচাইকারী" }, C: null },
  budget: { A: { en: "writer", bn: "লেখক" }, B: { en: "checker", bn: "যাচাইকারী" }, C: null },
};

const HUB: Record<Kind, { lines: readonly Text[]; icon: IconName }> = {
  single: { lines: [{ en: "Hub", bn: "হাব" }], icon: "steps" },
  chain: { lines: [{ en: "Hub", bn: "হাব" }, { en: "not needed", bn: "লাগে না" }], icon: "steps" },
  routing: { lines: [{ en: "Router", bn: "রাউটার" }, { en: "classify", bn: "শ্রেণি ঠিক" }], icon: "steps" },
  parallel: { lines: [{ en: "Code", bn: "কোড" }, { en: "split · merge", bn: "ভাগ · জোড়া" }], icon: "steps" },
  orchestrator: { lines: [{ en: "Lead", bn: "লিড" }, { en: "plan · join", bn: "প্ল্যান · জোড়া" }], icon: "user" },
  evaluator: { lines: [{ en: "Answer", bn: "উত্তর" }, { en: "checker ok", bn: "যাচাই ঠিক" }], icon: "tick" },
  budget: { lines: [{ en: "Budget", bn: "বাজেট" }, { en: `${BUDGET_CALLS} calls`, bn: `${BUDGET_CALLS}টা কল` }], icon: "level" },
};

const KIND_NAME: Record<Kind, Text> = {
  single: { en: "one call", bn: "একটা কল" },
  chain: { en: "prompt chaining", bn: "prompt chaining" },
  routing: { en: "routing", bn: "routing" },
  parallel: { en: "parallelization", bn: "parallelization" },
  orchestrator: { en: "orchestrator-workers", bn: "orchestrator-workers" },
  evaluator: { en: "evaluator-optimizer", bn: "evaluator-optimizer" },
  budget: { en: "evaluator loop with a budget", bn: "বাজেটসহ evaluator লুপ" },
};

const LANES: readonly { node: NodeId; label: string }[] = [
  { node: "hub", label: "H" },
  { node: "A", label: "A" },
  { node: "B", label: "B" },
  { node: "C", label: "C" },
];
const LANE_Y0 = 408;
const AXIS_X = 150;
const AXIS_W = 500;
const MAX_S = BUDGET_CALLS * CALL_S;
const xAt = (s: number) => r2(AXIS_X + (s / MAX_S) * AXIS_W);

function noteSpot(p: Place): readonly [number, number] {
  const h = p.w * 1.155;
  if (p.note === "above") return [p.x, p.y - h - 18];
  if (p.note === "below") return [p.x, p.y + h + 22];
  return [p.x + p.w + 70, p.y];
}

/** The path of one task through a pattern, with a switch to run the workers one by one or together. */
export function AgentOrchestrationStage({ step, reduced, onLive }: StageProps) {
  const [together, setTogether] = useState(false);
  const kind = kindAt(step);
  const edges = edgesFor(kind);
  const total = totalSeconds(kind, together);
  const calls = callCount(kind, together);
  const enabled = kind === "parallel" || kind === "orchestrator";
  const kindName = KIND_NAME[kind];

  const label = useBn(`Pattern ${kindName.en}: ${calls} model calls, ${total} s`, `প্যাটার্ন ${kindName.bn}: ${calls}টা মডেল কল, ${total} s`);
  const group = useBn("Workers", "ওয়ার্কার");
  const oneText = useBn("One by one", "একটার পর একটা");
  const togetherText = useBn("At the same time", "একসঙ্গে");

  const hubCalls = callsOf(kind, together, "hub");
  const hubNote = windowText(hubCalls);
  const hubFace = HUB[kind];
  const hubUsed = hubCalls.length > 0 || kind === "parallel" || kind === "evaluator" || kind === "budget";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={POS.laptop.x} y={POS.laptop.y + 28} w={104} active />
        {(["hub", ...WORKERS] as const).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={id === "hub" ? hubUsed : callsOf(kind, together, id).length > 0} />
        ))}

        {edges.map((e) => {
          const a = anchor(e.from, e.to);
          const b = anchor(e.to, e.from);
          const bend = e.bend ?? 0;
          const path = linkPath(a, b, bend);
          const mid = middle(a, b, bend);
          const state = e.state === "skip" ? "skipped" : e.state === "back" ? "response" : "request";
          const moving = !reduced && e.state !== "skip";
          return (
            <g key={`${e.from}-${e.to}`}>
              <Link id={`ao-${e.from}-${e.to}`} from={a} to={b} state={state} bend={bend} />
              {moving ? <Traveller path={path} colour={e.state === "back" ? "#4f9a58" : "#d0683a"} /> : null}
              {moving && e.ret ? <Traveller path={path} reverse colour="#4f9a58" /> : null}
              {kind === "budget" && e.to === "hub" ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en="stop" bn="থামুন" tone="green" /> : null}
              {e.pill ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={`${CALL_S} s`} bn={`${CALL_S} s`} /> : null}
            </g>
          );
        })}
        {kind === "evaluator" || kind === "budget" ? <Pill className="dts-hop" x={572} y={112} en="feedback" bn="মতামত" /> : null}

        <IsoLaptop x={POS.laptop.x} y={POS.laptop.y} active />
        <Pill x={POS.laptop.x} y={POS.laptop.y - 87} en="ready to ship?" bn="শিপের জন্য তৈরি?" tone="green" />
        <Pill x={POS.laptop.x} y={POS.laptop.y + 80} en="build 4.2" bn="build 4.2" />

        <IsoCube x={POS.hub.x} y={POS.hub.y} w={POS.hub.w} tone={POS.hub.tone} icon={hubFace.icon} active={hubUsed} dim={!hubUsed} lines={hubFace.lines.map((l) => <SvgT key={l.en} en={l.en} bn={l.bn} />)} />
        {hubNote ? <Pill className="dts-hop" x={noteSpot(POS.hub)[0]} y={noteSpot(POS.hub)[1]} en={hubNote} bn={hubNote} /> : null}
        {kind === "budget" ? <Pill className="dts-hop" x={POS.hub.x} y={noteSpot(POS.hub)[1]} en="alert" bn="সতর্কতা" tone="green" /> : null}

        {WORKERS.map((id) => {
          const p = POS[id];
          const mine = callsOf(kind, together, id);
          const role = ROLE[kind][id];
          const note = windowText(mine);
          const spot = noteSpot(p);
          const lines = [<SvgT key="n" en={`LLM ${id}`} bn={`LLM ${id}`} />, ...(role ? [<SvgT key="r" en={role.en} bn={role.bn} />] : [])];
          return (
            <g key={id}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon="server" active={mine.length > 0} dim={mine.length === 0} lines={lines} />
              {note ? <Pill className="dts-hop" x={spot[0]} y={spot[1]} en={note} bn={note} /> : null}
            </g>
          );
        })}

        <text x={60} y={LANE_Y0 + 9} fontSize="12" fontWeight="700" fill="#1d1b18" textAnchor="middle">
          <SvgT en="Time" bn="সময়" />
        </text>
        {LANES.map((lane, i) => (
          <g key={lane.node}>
            <rect x={AXIS_X} y={LANE_Y0 + i * 15} width={AXIS_W} height="12" rx="3" fill="#f1e9db" />
            <text x={AXIS_X - 10} y={LANE_Y0 + i * 15 + 10} fontSize="11" fontWeight="700" fill="#46413b" textAnchor="end">
              <SvgT en={lane.label} bn={lane.label} />
            </text>
            {callsOf(kind, together, lane.node).map((c) => (
              <rect key={c.start} x={xAt(c.start)} y={LANE_Y0 + i * 15} width={r2(xAt(c.end) - xAt(c.start) - 1.5)} height="12" rx="3" fill="#d0683a" stroke="#46413b" strokeWidth="1" />
            ))}
          </g>
        ))}
        {[0, 4, 8, 12, 16].map((s) => (
          <text key={s} x={xAt(s)} y={LANE_Y0 + 74} fontSize="10" fill="#46413b" textAnchor="middle">
            <SvgT en={`${s} s`} bn={`${s} s`} />
          </text>
        ))}
        <line x1={xAt(total)} x2={xAt(total)} y1={LANE_Y0 - 4} y2={LANE_Y0 + 62} stroke="#1d1b18" strokeWidth="1.5" strokeDasharray="4 3" />
        <Pill x={r2(xAt(total) + 36)} y={LANE_Y0 + 31} en={`${total} s`} bn={`${total} s`} tone="green" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!together} aria-label={oneText} disabled={!enabled} onClick={() => { setTogether(false); onLive(false); }}>
          <T en="One by one" bn="একটার পর একটা" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={together} aria-label={togetherText} disabled={!enabled} onClick={() => { setTogether(true); onLive(true); }}>
          <T en="At the same time" bn="একসঙ্গে" />
        </button>
      </div>
    </div>
  );
}
