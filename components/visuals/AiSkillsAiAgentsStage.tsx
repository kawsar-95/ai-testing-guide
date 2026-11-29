"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CAP_DEFAULT, CAP_MAX, CAP_MIN, TASK_TURNS, answered, capFrom, halted, slotKind, toolCallsDone, turnsUsed } from "@/lib/visuals/ai-skills-ai-agents";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const YOU = { x: 110, y: 380 };
const MODEL = { x: 370, y: 270, w: 56 };
const TOOL = { x: 650, y: 270, w: 56 };
const CUBE_H = (w: number) => w * 1.155;
const SLOT_X = (k: number) => 190 + k * 56;
const SLOT_Y = 46;

type Text = { en: string; bn: string };

function modelNote(step: number, stopped: boolean, done: boolean): Text | null {
  if (stopped && step >= 4) return { en: "stopped: max_turns", bn: "থামল: max_turns" };
  if (step === 0) return { en: "gets the goal", bn: "লক্ষ্য পায়" };
  if (step === 1) return { en: "stop_reason: tool_use", bn: "থামার কারণ: tool_use" };
  if (step === 2) return { en: "waits for the tool", bn: "টুলের অপেক্ষায়" };
  if (step === 3) return { en: "reads tool_result", bn: "tool_result পড়ে" };
  if (step === 4) return { en: "asks again", bn: "আবার চায়" };
  if (done) return { en: "no tool call: done", bn: "টুল কল নেই: শেষ" };
  return null;
}

/** The turn strip: ten slots, filled as turns are used, with a line where max_turns cuts it. */
function Strip({ step, cap }: { step: number; cap: number }) {
  const capX = SLOT_X(cap - 1) + 22 + 6;
  return (
    <g>
      <Pill x={92} y={SLOT_Y + 17} en="turns" bn="টার্ন" />
      {Array.from({ length: CAP_MAX }, (_, k) => {
        const turn = k + 1;
        const kind = slotKind(turn, step, cap);
        const beyond = turn > cap;
        const fill = kind === "tool" ? "#f3c7ae" : kind === "final" ? "#cfe3b2" : beyond ? "#e9e2d6" : "#fffaf2";
        const stroke = kind === "tool" ? "#d0683a" : kind === "final" ? "#4f9a58" : "#c6bbac";
        return (
          <g key={turn} opacity={beyond ? 0.55 : 1}>
            <rect x={SLOT_X(k)} y={SLOT_Y} width={44} height={34} rx={8} fill="#1d1b18" opacity={kind === "empty" ? 0 : 0.18} transform="translate(2 3)" />
            <rect x={SLOT_X(k)} y={SLOT_Y} width={44} height={34} rx={8} fill={fill} stroke={stroke} strokeWidth={kind === "empty" ? 1.5 : 2.2} strokeDasharray={kind === "empty" ? "4 4" : undefined} />
            <text x={SLOT_X(k) + 22} y={SLOT_Y + 22} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
              {turn}
            </text>
          </g>
        );
      })}
      <line x1={capX} y1={SLOT_Y - 10} x2={capX} y2={SLOT_Y + 44} stroke="#b8402a" strokeWidth={3} strokeLinecap="round" />
      <Pill x={Math.min(capX, 730)} y={SLOT_Y + 66} en="max_turns" bn="max_turns" />
    </g>
  );
}

/** A red cross: the hook blocked the call. */
function Blocked({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x + 1.5} cy={y + 2.5} r={15} fill="#1d1b18" />
      <circle cx={x} cy={y} r={15} fill="#f3c7ae" stroke="#1d1b18" strokeWidth={2} />
      <path d={`M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}`} stroke="#b8402a" strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
}

/** The agent loop: goal in, tool_use out, tool_result back, with a turn strip and a max_turns slider. */
export function AiSkillsAiAgentsStage({ step, reduced, onLive }: StageProps) {
  const [cap, setCap] = useState(CAP_DEFAULT);
  const stopped = halted(step, cap);
  const done = answered(step, cap);
  const turns = turnsUsed(step, cap);
  const calls = toolCallsDone(step, cap);
  const hookStep = step === 6;
  const looping = step === 4 && !stopped;

  const label = useBn(
    `Agent loop, step ${step + 1}: ${turns} turns used, ${calls} tool calls, max_turns ${cap}`,
    `এজেন্ট লুপ, ধাপ ${step + 1}: ${turns} টার্ন, ${calls} টুল কল, max_turns ${cap}`,
  );
  const group = useBn("Turn cap", "টার্ন সীমা");
  const sliderLabel = useBn(`max_turns, ${cap}`, `max_turns, ${cap}`);

  const goalState = step === 0 ? "request" : done ? "response" : "idle";
  const useState_ = stopped && step >= 4 ? "idle" : step === 1 || step === 2 || looping ? "request" : "idle";
  const backState = stopped && step >= 4 ? "idle" : step === 3 || looping ? "response" : "idle";

  const goalA = [YOU.x + 78, YOU.y - 16] as const;
  const goalB = [MODEL.x - 46, MODEL.y + 44] as const;
  const goalPath = linkPath(goalA, goalB, 0.12);
  const useA = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const useB = [TOOL.x - TOOL.w - 10, TOOL.y] as const;
  const usePath = linkPath(useA, useB, 0.2);
  const backPath = linkPath(useB, useA, 0.2);
  const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  const useMid = mid(useA, useB);
  const goalMid = mid(goalA, goalB);

  const note = modelNote(step, stopped, done);
  const aboveY = (c: { y: number; w: number }) => c.y - CUBE_H(c.w) - 18;
  const belowY = (c: { y: number; w: number }) => c.y + CUBE_H(c.w) + 22;
  const toolActive = step === 2 || looping;
  const toolDim = step === 0 || step === 1 || step === 5 || (stopped && step >= 4);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Strip step={step} cap={cap} />

        <Tile x={YOU.x} y={YOU.y + 28} w={104} active={step === 0 || done} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={!stopped} />
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={toolActive} />

        <Link id="aa-link-goal" from={goalA} to={goalB} state={goalState} bend={0.12} />
        <Link id="aa-link-use" from={useA} to={useB} state={hookStep ? "skipped" : useState_} bend={0.2} />
        <Link id="aa-link-back" from={useB} to={useA} state={backState} bend={0.2} />
        {!reduced && step === 0 ? <Traveller path={goalPath} colour="#d0683a" /> : null}
        {!reduced && done ? <Traveller path={goalPath} reverse colour="#4f9a58" /> : null}
        {!reduced && (step === 1 || looping) ? <Traveller path={usePath} colour="#d0683a" /> : null}
        {!reduced && (step === 3 || looping) ? <Traveller path={backPath} colour="#4f9a58" /> : null}

        {step === 0 ? <Pill className="dts-hop" x={goalMid[0] - 6} y={goalMid[1] - 34} en="goal" bn="লক্ষ্য" /> : null}
        {done ? <Pill className="dts-hop" x={goalMid[0] - 6} y={goalMid[1] - 34} en="answer" bn="উত্তর" tone="green" /> : null}
        {step >= 1 && step <= 4 && !stopped ? <Pill className="dts-hop" x={useMid[0]} y={useMid[1] + 40} en="tool_use" bn="tool_use" /> : null}
        {(step === 3 || looping) ? <Pill className="dts-hop" x={useMid[0]} y={useMid[1] - 40} en="tool_result" bn="tool_result" tone="green" /> : null}
        {hookStep ? <Blocked x={useMid[0]} y={useMid[1] + 2} /> : null}

        <IsoLaptop x={YOU.x} y={YOU.y} active={step === 0 || done} />
        <Pill x={YOU.x} y={YOU.y + 78} en="You" bn="আপনি" tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="globe" active={!stopped} dim={stopped && step >= 4} lines={[<SvgT key="m" en="Model" bn="মডেল" />]} />
        {note ? <Pill className="dts-hop" x={MODEL.x} y={aboveY(MODEL)} en={note.en} bn={note.bn} tone={done ? "green" : "paper"} /> : null}

        <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone={hookStep ? "yellow" : "blue"} icon="server" active={toolActive} dim={toolDim} lines={[<SvgT key="t" en="Tool" bn="টুল" />]} />
        {hookStep ? <Pill className="dts-hop" x={TOOL.x} y={aboveY(TOOL)} en="PreToolUse hook" bn="PreToolUse হুক" /> : null}
        {hookStep ? <Pill className="dts-hop" x={TOOL.x} y={belowY(TOOL)} en="never runs" bn="চলেই না" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={TOOL.x} y={belowY(TOOL)} en="runs the tests" bn="টেস্ট চালায়" /> : null}
        {looping ? <Pill className="dts-hop" x={TOOL.x} y={belowY(TOOL)} en={`tool call ${calls}`} bn={`টুল কল ${calls}`} /> : null}

        {step >= 5 && !hookStep ? (
          <Pill className="dts-hop" x={TOOL.x} y={belowY(TOOL)} en={stopped ? `no answer · ${turns} of ${TASK_TURNS}` : `${TASK_TURNS} turns`} bn={stopped ? `উত্তর নেই · ${turns} / ${TASK_TURNS}` : `${TASK_TURNS} টার্ন`} tone={stopped ? "paper" : "green"} />
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="max_turns" bn="সর্বোচ্চ টার্ন (max_turns)" />
          </span>
          <input
            type="range"
            min={CAP_MIN}
            max={CAP_MAX}
            step={1}
            value={cap}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = capFrom(Number(e.target.value));
              setCap(v);
              onLive(v);
            }}
          />
          <strong>{cap}</strong>
        </label>
      </div>
    </div>
  );
}
