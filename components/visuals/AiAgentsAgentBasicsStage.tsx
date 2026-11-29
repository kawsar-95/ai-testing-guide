"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { WORKFLOW_STEPS, decisionsSoFar, toolCallsSoFar, view, workflowDone } from "@/lib/visuals/ai-agents-agent-basics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 255 };
const SCRIPT = { x: 250, y: 110, w: 46 };
const MODEL = { x: 290, y: 340, w: 46 };
const TOOLS = { x: 580, y: 340, w: 46 };
const PILL_X = [430, 560, 700] as const;
const LANE_Y = 110;

/** Two lanes for one task: a script that follows 3 fixed steps, and an agent whose model picks each step. */
export function AiAgentsAgentBasicsStage({ step, reduced, onLive }: StageProps) {
  const [retry, setRetry] = useState(false);
  const v = view(step, retry);
  const calls = toolCallsSoFar(step, retry);
  const turns = decisionsSoFar(step, retry);
  const wfDone = workflowDone(step);
  const wfRunning = step === 1;
  const agentOn = step >= 3;
  const toolBusy = agentOn && !v.final && !v.stopped;

  const label = useBn(
    `Workflow with ${wfDone} fixed steps, and an agent with ${calls} tool calls and ${turns} decisions`,
    `Workflow-এ ${wfDone}টা নির্দিষ্ট ধাপ, আর agent-এ ${calls}টা tool call ও ${turns}টা সিদ্ধান্ত`,
  );
  const group = useBn("Agent run", "Agent-এর run");
  const firstOk = useBn("First fix works", "প্রথম ফিক্সে কাজ হয়");
  const firstFails = useBn("First fix fails", "প্রথম ফিক্স ব্যর্থ");

  const tool = v.round?.tool ?? "";
  const nextStep = step === 4 && v.next;
  const decideEn = nextStep ? `next: ${v.next?.en}` : v.final ? "report · no tool call" : v.stopped ? "stopped at once" : step >= 7 ? "cannot finish · asks again" : v.round ? `decide: ${v.round.decide.en}` : "";
  const decideBn = nextStep ? `পরে: ${v.next?.bn}` : v.final ? "রিপোর্ট · tool call নেই" : v.stopped ? "সঙ্গে সঙ্গে থামল" : step >= 7 ? "শেষ হয় না · আবার চায়" : v.round ? `সিদ্ধান্ত: ${v.round.decide.bn}` : "";

  // links
  const laptopTop = [122, 204] as const;
  const scriptIn = [SCRIPT.x - SCRIPT.w - 10, SCRIPT.y + 10] as const;
  const laptopBottom = [172, 278] as const;
  const modelIn = [MODEL.x - MODEL.w - 10, MODEL.y - 8] as const;
  const reqA = [MODEL.x + MODEL.w + 10, 322] as const;
  const reqB = [TOOLS.x - TOOLS.w - 10, 322] as const;
  const resA = [TOOLS.x - TOOLS.w - 10, 358] as const;
  const resB = [MODEL.x + MODEL.w + 10, 358] as const;
  const midX = (reqA[0] + reqB[0]) / 2;

  const wfEdges: readonly (readonly [readonly [number, number], readonly [number, number]])[] = [
    [[SCRIPT.x + SCRIPT.w + 10, LANE_Y], [PILL_X[0] - 56, LANE_Y]],
    [[PILL_X[0] + 56, LANE_Y], [PILL_X[1] - 46, LANE_Y]],
    [[PILL_X[1] + 46, LANE_Y], [PILL_X[2] - 58, LANE_Y]],
  ];

  const reqState = v.stopped || v.final || !agentOn ? "skipped" : v.resultIn ? "idle" : "request";
  const resState = v.final || v.stopped || !agentOn ? "skipped" : v.resultIn ? "response" : "idle";
  const passed = !!v.round?.pass && v.resultIn;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 6} />
        <g opacity={agentOn ? 0.55 : 1}>
          <Tile x={SCRIPT.x} y={SCRIPT.y + SCRIPT.w * 0.75} w={SCRIPT.w * 1.55} active={wfRunning} />
        </g>
        <g opacity={agentOn || step === 0 ? 1 : 0.45}>
          <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={agentOn && !v.final} />
          <Tile x={TOOLS.x} y={TOOLS.y + TOOLS.w * 0.75} w={TOOLS.w * 1.55} active={toolBusy && !v.resultIn} />
        </g>

        {/* harness box */}
        <rect x={200} y={262} width={570} height={190} rx={18} fill="none" stroke={agentOn ? "#7fc278" : "#b2d491"} strokeWidth={2} strokeDasharray="7 6" opacity={agentOn || step === 0 ? 1 : 0.5} />

        {/* top lane */}
        <Pill x={330} y={38} en="Workflow: code sets the path" bn="Workflow: কোড পথ ঠিক করে" />
        <Pill x={90} y={38} en="task: checkout" bn="কাজ: checkout" tone="green" />
        <Link id="ab-link-wf-in" from={laptopTop} to={scriptIn} state={wfRunning ? "request" : "idle"} bend={0} />
        {wfEdges.map(([a, b], i) => (
          <g key={i}>
            <Link id={`ab-link-wf-${i}`} from={a} to={b} state={wfRunning ? "request" : step >= 2 ? "response" : "idle"} bend={0} />
            {!reduced && wfRunning ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
          </g>
        ))}
        {!reduced && wfRunning ? <Traveller path={linkPath(laptopTop, scriptIn, 0)} colour="#d0683a" /> : null}
        {WORKFLOW_STEPS.map((s, i) => (
          <Pill key={s.en} x={PILL_X[i] ?? 0} y={LANE_Y} en={s.en} bn={s.bn} tone={step >= 1 ? "green" : "paper"} />
        ))}
        <g opacity={agentOn ? 0.55 : 1}>
          <IsoCube x={SCRIPT.x} y={SCRIPT.y} w={SCRIPT.w} tone="blue" icon="steps" active={wfRunning} lines={[<SvgT key="a" en="Script" bn="স্ক্রিপ্ট" />]} />
        </g>
        <Pill className="dts-hop" x={SCRIPT.x} y={SCRIPT.y + 78} en={`steps ${wfDone} / 3 fixed`} bn={`ধাপ ${wfDone} / 3 নির্দিষ্ট`} tone={step >= 1 ? "green" : "paper"} />
        {step === 2 ? <Pill className="dts-hop" x={PILL_X[1]} y={LANE_Y + 52} en="no 2nd file · no re-run" bn="2nd file নেই · re-run নেই" /> : null}

        {/* laptop */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="tester" bn="টেস্টার" tone="green" />
        {step === 6 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 116} en="press Esc" bn="Esc চাপুন" tone="green" /> : null}

        {/* bottom lane */}
        <Pill x={330} y={262} en="Agent: model picks the path" bn="Agent: model পথ বাছে" />
        <Link id="ab-link-in" from={laptopBottom} to={modelIn} state={step === 3 ? "request" : agentOn ? "idle" : "skipped"} bend={0.08} />
        {!reduced && step === 3 ? <Traveller path={linkPath(laptopBottom, modelIn, 0.08)} colour="#d0683a" /> : null}
        <Link id="ab-link-req" from={reqA} to={reqB} state={reqState} bend={0} />
        <Link id="ab-link-res" from={resB} to={resA} state={resState} bend={0} />
        {!reduced && toolBusy && !v.resultIn ? <Traveller path={linkPath(reqA, reqB, 0)} colour="#d0683a" /> : null}
        {!reduced && toolBusy && v.resultIn ? <Traveller path={linkPath(resA, resB, 0)} colour="#4f9a58" /> : null}
        {v.round && !v.final ? <Pill className="dts-hop" x={midX} y={298} en={tool} bn={tool} /> : null}
        {v.final ? <Pill className="dts-hop" x={midX} y={340} en="no tool call" bn="tool call নেই" tone="green" /> : null}
        {v.round && v.resultIn && !v.final ? <Pill className="dts-hop" x={midX} y={384} en={v.round.result.en} bn={v.round.result.bn} tone={passed ? "green" : "paper"} /> : null}

        <g opacity={agentOn || step === 0 ? 1 : 0.45}>
          <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="change" active={agentOn && !v.stopped} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
          <IsoCube x={TOOLS.x} y={TOOLS.y} w={TOOLS.w} tone="violet" icon="server" dim={v.final || v.stopped} active={toolBusy} lines={[<SvgT key="a" en="Tools" bn="টুল" />]} />
        </g>
        {decideEn ? <Pill className="dts-hop" x={MODEL.x} y={420} en={decideEn} bn={decideBn} tone={v.final ? "green" : "paper"} /> : null}
        {agentOn ? <Pill className="dts-hop" x={TOOLS.x} y={420} en={v.stopped ? "Edit · canceled" : v.final ? "not called" : `tool calls · ${calls}`} bn={v.stopped ? "Edit · বাতিল" : v.final ? "ডাকা হয়নি" : `tool call · ${calls}`} tone={v.stopped ? "paper" : "green"} /> : null}
        {v.final ? <Pill className="dts-hop" x={TOOLS.x} y={297} en={`${calls} tool calls · ${turns} decisions`} bn={`${calls}টা tool call · ${turns}টা সিদ্ধান্ত`} tone="green" /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={630} y={262} en="max_turns: no limit" bn="max_turns: সীমা নেই" /> : null}
        <Pill x={485} y={452} en="harness: tools · context · limits" bn="harness: tool · context · সীমা" tone={agentOn ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!retry} aria-label={firstOk} onClick={() => { setRetry(false); onLive(false); }}>
          <T en="First fix works" bn="প্রথম ফিক্সে কাজ হয়" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={retry} aria-label={firstFails} onClick={() => { setRetry(true); onLive(true); }}>
          <T en="First fix fails" bn="প্রথম ফিক্স ব্যর্থ" />
        </button>
      </div>
    </div>
  );
}
