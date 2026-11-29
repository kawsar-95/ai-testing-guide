"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { clampSubagents, DEFAULT_SUBAGENTS, leadK, MAX_SUBAGENTS, MIN_SUBAGENTS, RETURN_STEP, singleAgentK, subK, totalSoFarK, WORK_K, WORK_STEP } from "@/lib/visuals/subagents";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller } from "./iso";
import type { StageProps } from "./StepVisual";

const round2 = (v: number) => Math.round(v * 100) / 100;
const LEAD = { x: 400, y: 100, w: 52 };
const SUB_Y = 330;
const SUB_W = 40;
const GAP = 140;
const BAR_X = 520;
const BAR_MAX = 200; // px for the biggest context (one agent, 5 subagents)
const SUB_BAR_W = 80; // px for WORK_K tokens

/** Short note on the left, one for each step. */
const NOTES: readonly { en: string; bn: string }[] = [
  { en: "big task · 3k", bn: "বড় কাজ · 3k" },
  { en: "goal + limits", bn: "লক্ষ্য + সীমা" },
  { en: "own context", bn: "নিজস্ব কনটেক্সট" },
  { en: "final message only", bn: "শুধু শেষ message" },
  { en: "merge summaries", bn: "সারাংশ জোড়া" },
  { en: "single agent", bn: "একক এজেন্ট" },
  { en: "more tokens", bn: "বেশি টোকেন" },
];

function Bar({ x, y, w, fill, reduced, dashed = false }: { x: number; y: number; w: number; fill: string; reduced: boolean; dashed?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={Math.max(w, 0)} height="12" rx="6" fill={dashed ? "none" : fill} stroke={dashed ? "#46413b" : "#1d1b18"} strokeWidth={dashed ? 2 : 1.5} strokeDasharray={dashed ? "5 4" : undefined} style={reduced ? undefined : { transition: "width 400ms ease" }} />
    </g>
  );
}

/** A lead agent, 1 to 5 subagents, and the tokens in each context. Token sizes are example numbers. */
export function SubagentsStage({ step, reduced, onLive }: StageProps) {
  const [n, setN] = useState(DEFAULT_SUBAGENTS);
  const count = clampSubagents(n);
  const lead = leadK(step, count);
  const total = totalSoFarK(step, count);
  const single = singleAgentK(count);
  const scale = BAR_MAX / singleAgentK(MAX_SUBAGENTS);
  const showSubs = step >= 1;
  const note = NOTES[Math.max(0, Math.min(step, NOTES.length - 1))] ?? NOTES[0];
  const label = useBn("A lead agent that hands work to subagents and gets summaries back", "একটা লিড এজেন্ট সাবএজেন্টদের কাজ দেয় আর সারাংশ ফেরত পায়");
  const group = useBn("Number of subagents", "সাবএজেন্টের সংখ্যা");
  const sliderLabel = useBn("Number of subagents, 1 to 5", "সাবএজেন্টের সংখ্যা, 1 থেকে 5");
  const leadName = useBn("lead", "লিড");
  const tokens = useBn("tokens", "টোকেন");
  const xs = Array.from({ length: count }, (_, i) => round2(400 + (i - (count - 1) / 2) * GAP));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LEAD.x} y={LEAD.y + LEAD.w * 0.75} w={LEAD.w * 1.55} active={step === 0 || step === 4} />
        {showSubs ? xs.map((x) => <Tile key={`t${x}`} x={x} y={SUB_Y + SUB_W * 0.75} w={SUB_W * 1.55} active={step === WORK_STEP} />) : null}

        {showSubs
          ? xs.map((x, i) => {
              const a: readonly [number, number] = [round2(400 + (x - 400) * 0.25), 176];
              const b: readonly [number, number] = [x, 282];
              const outState = step >= RETURN_STEP ? "idle" : "request";
              const dotOut = !reduced && step === 1;
              const dotBack = !reduced && step === RETURN_STEP;
              const outPath = `M${a[0]} ${a[1]}Q${round2((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.18)} ${round2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.18)} ${b[0]} ${b[1]}`;
              const backPath = `M${b[0]} ${b[1]}Q${round2((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18)} ${round2((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18)} ${a[0]} ${a[1]}`;
              return (
                <g key={`l${i}`}>
                  <Link id={`sub-out-${i}`} from={a} to={b} state={outState} />
                  {step >= RETURN_STEP ? <Link id={`sub-back-${i}`} from={b} to={a} state="response" /> : null}
                  {dotOut ? <Traveller path={outPath} colour="#d0683a" /> : null}
                  {dotBack ? <Traveller path={backPath} colour="#4f9a58" /> : null}
                </g>
              );
            })
          : null}

        <IsoCube x={LEAD.x} y={LEAD.y} w={LEAD.w} tone="yellow" icon="user" active={step === 0 || step === 4} lines={[<SvgT key="a" en="Lead" bn="লিড" />, <SvgT key="b" en="agent" bn="এজেন্ট" />]} />
        {showSubs
          ? xs.map((x, i) => (
              <g key={`s${i}`}>
                <IsoCube x={x} y={SUB_Y} w={SUB_W} tone="blue" icon="server" active={step === WORK_STEP} lines={[<SvgT key="a" en="Subagent" bn="সাবএজেন্ট" />]} />
                {step >= WORK_STEP ? (
                  <>
                    <Bar x={round2(x - SUB_BAR_W / 2)} y={398} w={round2((subK(step) / WORK_K) * SUB_BAR_W)} fill="#d0683a" reduced={reduced} />
                    <Pill x={x} y={436} en={`${subK(step)}k tokens`} bn={`${subK(step)}k টোকেন`} />
                  </>
                ) : null}
              </g>
            ))
          : null}

        <Pill className="dts-hop" x={150} y={60} en={note.en} bn={note.bn} tone={step === 3 ? "green" : "paper"} />
        {step >= WORK_STEP ? <Pill className="dts-hop" x={150} y={110} en={`total · ${total}k tokens`} bn={`মোট · ${total}k টোকেন`} tone={step >= 6 ? "green" : "paper"} /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={150} y={160} en="vague = repeats" bn="অস্পষ্ট = পুনরাবৃত্তি" /> : null}

        <Bar x={BAR_X} y={84} w={round2(lead * scale)} fill="#4f9a58" reduced={reduced} />
        <Pill x={BAR_X + 75} y={62} en={`${leadName} · ${lead}k`} bn={`${leadName} · ${lead}k`} tone="green" />
        {step >= 5 ? (
          <>
            <Bar x={BAR_X} y={128} w={round2(single * scale)} fill="none" reduced={reduced} dashed />
            <Pill className="dts-hop" x={BAR_X + 100} y={162} en={`one agent: ${single}k ${tokens}`} bn={`একক এজেন্ট: ${single}k ${tokens}`} />
          </>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Subagents" bn="সাবএজেন্ট" /> · {count}{" "}
          <input type="range" min={MIN_SUBAGENTS} max={MAX_SUBAGENTS} step={1} value={count} aria-label={sliderLabel} onChange={(e) => { const v = clampSubagents(Number(e.target.value)); setN(v); onLive(v); }} />
        </label>
      </div>
    </div>
  );
}
