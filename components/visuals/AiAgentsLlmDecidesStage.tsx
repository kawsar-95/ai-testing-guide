"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { RATE_STEP, RUNS_STEP, STOP_REASONS, TOTAL_RUNS, clampRuns, gives400, passPercent, passes, runPasses, stopReasonAt, toolChoiceAt } from "@/lib/visuals/ai-agents-llm-decides";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 170 };
const MODEL = { x: 400, y: 170, w: 60 };
const TOOL = { x: 690, y: 170, w: 50 };
const CELL_W = 12;
const GAP = 2;
const STRIP_X = (800 - (TOTAL_RUNS * CELL_W + (TOTAL_RUNS - 1) * GAP)) / 2;
const STOP_X: Record<string, number> = { tool_use: 205, end_turn: 335, max_tokens: 470, refusal: 600 };

/** What the Model cube says, the link pills and the tool note at each step. */
function scene(step: number) {
  const q = step >= 5 ? { en: "Is login up?", bn: "login চালু?" } : { en: "staging login up?", bn: "staging login চালু?" };
  const link1 =
    step === 0 ? q
    : step === 2 ? { en: "answer", bn: "উত্তর" }
    : step === 5 ? { en: "no environment", bn: "environment নেই" }
    : step === 6 ? { en: "system prompt", bn: "system prompt" }
    : step === 7 ? { en: "forced tool", bn: "জোর করা tool" }
    : step === 1 ? q
    : null;
  const link2 = step === 1 ? { en: "tool_use", bn: "tool_use" } : step === 2 ? { en: "tool_result", bn: "tool_result" } : step === 5 ? { en: "tool_use", bn: "tool_use" } : null;
  const toolNote = step === 1 ? { en: "GET /health", bn: "GET /health" } : step === 2 ? { en: "200 OK", bn: "200 OK" } : step === 5 ? { en: "GET prod URL", bn: "GET prod URL" } : step === 0 ? { en: "tool: http_get", bn: "tool: http_get" } : null;
  const modelNote =
    step === 1 ? { en: "text + tool_use", bn: "text + tool_use" }
    : step === 2 ? { en: "no tool call: loop ends", bn: "tool call নেই: loop শেষ" }
    : step === 3 ? { en: "same question", bn: "একই প্রশ্ন" }
    : step === 5 ? { en: "guesses the URL", bn: "URL অনুমান করে" }
    : step === 6 ? { en: "asks for environment", bn: "environment চায়" }
    : null;
  return { link1, link2, toolNote, modelNote };
}

/** The model, one tool, the stop reasons and the row of 50 runs of the "The LLM Decides" visual. */
export function AiAgentsLlmDecidesStage({ step, reduced, onLive }: StageProps) {
  const [runs, setRuns] = useState(TOTAL_RUNS);
  const n = clampRuns(runs);
  const sc = scene(step);
  const stop = stopReasonAt(step);
  const choice = toolChoiceAt(step);
  const forced = gives400(step);
  const showRuns = step === RUNS_STEP || step === RATE_STEP;
  const showRate = step === RATE_STEP;
  const toolUsed = step >= 1 && step <= 5 && step !== 6;
  const toolActive = step === 1 || step === 5 || (step === 2);
  const pct = passPercent(n);
  const passed = passes(n);
  const sliderOn = showRuns;

  const label = useBn(`The model, the http_get tool and the stop reason ${stop ?? "none"}, step ${step + 1}`, `model, http_get tool আর stop reason ${stop ?? "নেই"}, ধাপ ${step + 1}`);
  const group = useBn("Number of runs", "run-এর সংখ্যা");
  const sliderLabel = useBn("Number of runs, 1 to 50", "run-এর সংখ্যা, 1 থেকে 50");

  const a1: readonly [number, number] = [LAPTOP.x + 88, LAPTOP.y + 2];
  const b1: readonly [number, number] = [MODEL.x - MODEL.w - 10, MODEL.y + 2];
  const a2: readonly [number, number] = [MODEL.x + MODEL.w + 10, MODEL.y];
  const b2: readonly [number, number] = [TOOL.x - TOOL.w - 10, TOOL.y];
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const link1State = step === 2 || step === 6 ? "response" : "request";
  const link2State = step === 2 ? "response" : step === 1 || step === 5 ? "request" : "skipped";
  const modelTop = MODEL.y - MODEL.w * 1.155 - 18;
  const toolTop = TOOL.y - TOOL.w * 1.155 - 18;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={toolActive} />

        <Link id="llm-link-in" from={a1} to={b1} state={link1State} bend={0} />
        <Link id="llm-link-tool" from={a2} to={b2} state={link2State} bend={0} />
        {!reduced && (step === 0 || step === 1 || step === 5 || step === 7) ? <Traveller path={step === 1 || step === 5 ? p2 : p1} colour={step === 7 ? "#d0683a" : "#d0683a"} /> : null}
        {!reduced && (step === 2) ? <Traveller path={p2} reverse colour="#4f9a58" /> : null}
        {!reduced && (step === 2 || step === 6) ? <Traveller path={p1} reverse colour="#4f9a58" /> : null}
        {sc.link1 ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 26} en={sc.link1.en} bn={sc.link1.bn} tone={step === 2 || step === 6 ? "green" : "paper"} /> : null}
        {sc.link2 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 26} en={sc.link2.en} bn={sc.link2.bn} tone={step === 2 ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester" bn="টেস্টার" tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="globe" active lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={modelTop} en={`tool_choice: ${choice}`} bn={`tool_choice: ${choice}`} tone={forced ? "paper" : "green"} />
        {sc.modelNote && !forced ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 118} en={sc.modelNote.en} bn={sc.modelNote.bn} /> : null}

        <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone="violet" icon="server" dim={!toolUsed && step !== 0} lines={[<SvgT key="a" en="http_get" bn="http_get" />]} />
        {sc.toolNote ? <Pill className="dts-hop" x={TOOL.x} y={toolTop} en={sc.toolNote.en} bn={sc.toolNote.bn} /> : null}

        {forced ? (
          <g className="dts-hop">
            <rect x={MODEL.x - 52} y={MODEL.y + 105} width={104} height={30} rx={8} fill="#1d1b18" transform="translate(2 3)" />
            <rect x={MODEL.x - 52} y={MODEL.y + 105} width={104} height={30} rx={8} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <text x={MODEL.x} y={MODEL.y + 125} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fffaf2">
              <SvgT en="400 error" bn="400 এরর" />
            </text>
          </g>
        ) : null}
        {forced ? <Pill className="dts-hop" x={400} y={345} en="new models reject any / tool" bn="নতুন model any / tool নেয় না" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={400} y={345} en="Ask for the environment" bn="environment জিজ্ঞেস করো" tone="green" /> : null}
        {step === 5 ? <Pill className="dts-hop" x={400} y={345} en="guess: production URL" bn="অনুমান: production URL" /> : null}

        {showRuns ? (
          <g>
            <text x={STRIP_X} y={331} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`runs · ${n} / ${TOTAL_RUNS}`} bn={`run · ${n} / ${TOTAL_RUNS}`} />
            </text>
            {Array.from({ length: TOTAL_RUNS }, (_, i) => {
              const shown = i < n;
              const ok = runPasses(i);
              const fill = !shown ? "none" : !showRate ? "#c6bbac" : ok ? "#4f9a58" : "#d0683a";
              return <rect key={i} x={STRIP_X + i * (CELL_W + GAP)} y={340} width={CELL_W} height={30} rx={3} fill={fill} stroke={shown ? "#46413b" : "#c6bbac"} strokeWidth={1.2} strokeDasharray={shown ? undefined : "3 3"} />;
            })}
          </g>
        ) : null}
        {showRate ? (
          <g>
            <text x={STRIP_X} y={392} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`pass rate · ${passed} / ${n} (${pct}%)`} bn={`পাস রেট · ${passed} / ${n} (${pct}%)`} />
            </text>
            <rect x={STRIP_X} y={400} width={700} height={14} rx={7} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
            <rect x={STRIP_X + 1} y={401} width={Math.max(0, (698 * pct) / 100)} height={12} rx={6} fill="#4f9a58" />
          </g>
        ) : null}

        <text x={STOP_X.tool_use - 150} y={456} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="stop_reason →" bn="stop_reason →" />
        </text>
        {STOP_REASONS.map((r) => (
          <Pill key={r} x={STOP_X[r] ?? 0} y={452} en={r} bn={r} tone={r === stop ? "green" : "paper"} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Runs" bn="run" />
          <input
            type="range"
            min={1}
            max={TOTAL_RUNS}
            step={1}
            value={n}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampRuns(Number(e.target.value));
              setRuns(v);
              onLive(v);
            }}
          />
          <span aria-hidden="true">{n}</span>
        </label>
      </div>
    </div>
  );
}
