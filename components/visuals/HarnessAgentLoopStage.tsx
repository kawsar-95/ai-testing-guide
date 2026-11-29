"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_MAX_TURNS, MAX_TURNS_MAX, MAX_TURNS_MIN, TOOL_TURNS, TURNS_NEEDED, cellKind, clampMax, ended, outcomeFor, toolFor, turnsUsed } from "@/lib/visuals/harness-agent-loop";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 95, y: 170 };
const MODEL = { x: 350, y: 170, w: 58 };
const HARNESS = { x: 640, y: 170, w: 52 };
const CELL_W = 70;
const CELL_STEP = 76;
const CELL_X0 = 99;
const CELL_Y = 334;

const Y_LINK = 176;
const REQ_A = [LAPTOP.x + 92, Y_LINK] as const;
const REQ_B = [MODEL.x - MODEL.w - 10, Y_LINK] as const;
const CALL_A = [MODEL.x + MODEL.w + 10, Y_LINK] as const;
const CALL_B = [HARNESS.x - HARNESS.w - 10, Y_LINK] as const;
const BEND = 0.25;

/** The model, the harness and the track of turns, with a max_turns slider. */
export function HarnessAgentLoopStage({ step, reduced, onLive }: StageProps) {
  const [maxTurns, setMaxTurns] = useState(DEFAULT_MAX_TURNS);
  const used = turnsUsed(step, maxTurns);
  const outcome = outcomeFor(maxTurns);
  const success = outcome === "success";
  const finished = ended(step);
  const esc = step === 7;
  const turn = Math.max(1, used);
  const tool = toolFor(turn);

  const label = useBn(
    `Agent loop: turn ${used} of ${maxTurns}`,
    `এজেন্ট লুপ: ${maxTurns}-এর মধ্যে টার্ন ${used}`,
  );
  const group = useBn("max_turns limit", "max_turns সীমা");
  const sliderLabel = useBn("max_turns", "সর্বোচ্চ টার্ন (max_turns)");

  const toolPhase = step >= 1 && step <= 4;
  const callActive = step === 1 || step === 4;
  const backActive = step === 3 || step === 4;
  const reqState = step === 0 ? "request" : finished && success ? "response" : "idle";
  const callState = callActive ? "request" : "idle";
  const backState = backActive ? "response" : "idle";

  const reqPath = linkPath(REQ_A, REQ_B, 0);
  const reqBack = linkPath(REQ_A, REQ_B, 0);
  const callPath = linkPath(CALL_A, CALL_B, BEND);
  const backPath = linkPath(CALL_B, CALL_A, BEND);

  const modelNote = (() => {
    if (step === 0) return { en: "reads request", bn: "অনুরোধ পড়ে" };
    if (step === 1) return { en: `asks ${tool}`, bn: `চায় ${tool}` };
    if (step === 2) return { en: "waits", bn: "অপেক্ষা করে" };
    if (step === 3) return { en: "reads result", bn: "ফল পড়ে" };
    if (step === 4) return { en: "decides again", bn: "আবার ভাবে" };
    if (esc) return { en: "waits for you", bn: "আপনার অপেক্ষায়" };
    return success ? { en: "no tool call", bn: "টুল কল নেই" } : { en: "limit reached", bn: "সীমা শেষ" };
  })();
  const harnessNote = (() => {
    if (step === 2) return { en: "runs the tool", bn: "টুল চালায়" };
    if (step === 3) return { en: "result ready", bn: "ফল তৈরি" };
    if (step === 4) return { en: "runs tools", bn: "টুল চালায়" };
    if (esc) return { en: "tool canceled", bn: "টুল বাতিল" };
    return null;
  })();

  const resultPill = success ? { en: "subtype: success", bn: "সাবটাইপ: success" } : { en: "subtype: error_max_turns", bn: "সাবটাইপ: error_max_turns" };
  const bottomPill = esc ? { en: "Esc · tool call canceled", bn: "Esc · টুল কল বাতিল" } : step === 6 ? resultPill : null;

  const limitX = CELL_X0 + maxTurns * CELL_STEP - 3;
  const fade = reduced ? undefined : { transition: "fill 300ms ease" };
  const turnKey = `${TOOL_TURNS}/${TURNS_NEEDED}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit" data-turns={turnKey}>
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || (finished && success)} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step === 1 || step === 3 || step === 4 || finished} />
        <Tile x={HARNESS.x} y={HARNESS.y + HARNESS.w * 0.75} w={HARNESS.w * 1.55} active={step === 2 || step === 4} />

        <Link id="hal-link-request" from={REQ_A} to={REQ_B} state={reqState} bend={0} />
        <Link id="hal-link-call" from={CALL_A} to={CALL_B} state={callState} bend={BEND} />
        <Link id="hal-link-result" from={CALL_B} to={CALL_A} state={backState} bend={BEND} />
        {!reduced && step === 0 ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        {!reduced && finished && success ? <Traveller path={reqBack} reverse colour="#4f9a58" /> : null}
        {!reduced && callActive ? <Traveller path={callPath} colour="#d0683a" /> : null}
        {!reduced && backActive ? <Traveller path={backPath} colour="#4f9a58" /> : null}

        {step === 0 ? <Pill className="dts-hop" x={(REQ_A[0] + REQ_B[0]) / 2} y={Y_LINK - 28} en="request" bn="অনুরোধ" /> : null}
        {finished && success ? <Pill className="dts-hop" x={(REQ_A[0] + REQ_B[0]) / 2} y={Y_LINK - 28} en="answer" bn="উত্তর" tone="green" /> : null}
        {toolPhase && step !== 3 ? <Pill className="dts-hop" x={(CALL_A[0] + CALL_B[0]) / 2} y={Y_LINK + 48} en="tool call" bn="টুল কল" /> : null}
        {step === 3 || step === 4 ? <Pill className="dts-hop" x={(CALL_A[0] + CALL_B[0]) / 2} y={Y_LINK - 48} en="tool result" bn="টুল ফল" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || (finished && success)} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={esc ? "presses Esc" : "user"} bn={esc ? "Esc চাপে" : "ব্যবহারকারী"} tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="globe" active={step !== 2} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={`turn ${used} / ${maxTurns}`} bn={`টার্ন ${used} / ${maxTurns}`} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 26} en={modelNote.en} bn={modelNote.bn} tone={finished && success ? "green" : "paper"} />

        <IsoCube x={HARNESS.x} y={HARNESS.y} w={HARNESS.w} tone="blue" icon="server" dim={step < 2 || finished} active={step === 2 || step === 4} lines={[<SvgT key="a" en="Harness" bn="Harness" />]} />
        {step >= 1 && step <= 4 ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y - HARNESS.w * 1.155 - 18} en={tool} bn={tool} /> : null}
        {harnessNote ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y + HARNESS.w * 1.155 + 26} en={harnessNote.en} bn={harnessNote.bn} /> : null}

        {/* The track of turns: one cell for each turn up to max_turns, then the locked ones. */}
        <text x={CELL_X0} y={322} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="turns →" bn="টার্ন →" />
        </text>
        {Array.from({ length: MAX_TURNS_MAX }, (_, i) => {
          const t = i + 1;
          const kind = cellKind(t, step, maxTurns);
          const x = CELL_X0 + i * CELL_STEP;
          const fill = kind === "tool" ? "#d0683a" : kind === "final" ? "#4f9a58" : kind === "locked" ? "#e3d8c8" : "none";
          const solid = kind === "tool" || kind === "final";
          return (
            <g key={t}>
              <rect x={x} y={CELL_Y} width={CELL_W} height={38} rx={6} fill={fill} fillOpacity={kind === "locked" ? 0.7 : 1} stroke={solid ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={solid ? undefined : "4 4"} style={fade} />
              <text x={x + CELL_W / 2} y={CELL_Y + 24} textAnchor="middle" fontSize="14" fontWeight="800" fill={solid ? "#fffaf2" : "#8a8174"}>
                {kind === "final" ? "✓" : kind === "locked" ? "–" : t}
              </text>
            </g>
          );
        })}
        <line x1={limitX} y1={CELL_Y - 8} x2={limitX} y2={CELL_Y + 46} stroke="#d0683a" strokeWidth={3} strokeLinecap="round" />
        <Pill x={Math.min(Math.max(limitX - 36, 90), 710)} y={398} en={`limit · ${maxTurns}`} bn={`সীমা · ${maxTurns}`} />
        <text x={400} y={432} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="number: tool turn   ✓ final reply   – past the limit" bn="সংখ্যা: টুল টার্ন   ✓ শেষ উত্তর   – সীমার পরে" />
        </text>
        {bottomPill ? <Pill className="dts-hop" x={400} y={466} en={bottomPill.en} bn={bottomPill.bn} tone={success && step === 6 ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>{sliderLabel}</span>
          <input
            type="range"
            min={MAX_TURNS_MIN}
            max={MAX_TURNS_MAX}
            step={1}
            value={maxTurns}
            aria-label={sliderLabel}
            aria-valuetext={`${maxTurns}`}
            onChange={(e) => {
              const v = clampMax(Number(e.target.value));
              setMaxTurns(v);
              onLive(v);
            }}
          />
          <output aria-live="polite">{maxTurns}</output>
        </label>
        <span className="btn btn-outline" aria-hidden="true" style={{ pointerEvents: "none" }}>
          <T en={success ? "success" : "error_max_turns"} bn={success ? "সফল (success)" : "ব্যর্থ (error_max_turns)"} />
        </span>
      </div>
    </div>
  );
}
