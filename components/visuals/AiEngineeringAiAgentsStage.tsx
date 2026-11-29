"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_MESSAGES, MAX_TURNS, TOOL_NAME, rolesFor, sceneFor, type Role } from "@/lib/visuals/ai-engineering-ai-agents";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const APP = { x: 110, y: 250 };
const API = { x: 430, y: 140, w: 58 };
const TOOL = { x: 680, y: 290, w: 52 };
const CELL_W = 18;
const GAP = 2;
const ROLE_FILL: Record<Role, string> = { user: "#7fa9d6", tool_use: "#d0683a", tool_result: "#7fa9d6", end_turn: "#4f9a58" };

/** The agent loop: app, model and tool, with the history of messages growing underneath. */
export function AiEngineeringAiAgentsStage({ step, reduced, onLive }: StageProps) {
  const [doable, setDoable] = useState(true);
  const scene = sceneFor(step, doable);
  const roles = rolesFor(scene.messages, doable);
  const cap = scene.ended === "cap";
  const x0 = (800 - (MAX_MESSAGES * CELL_W + (MAX_MESSAGES - 1) * GAP)) / 2;

  const label = useBn(
    `Agent loop, ${scene.turns} of ${MAX_TURNS} turns, ${scene.messages} messages in the history`,
    `এজেন্ট লুপ, ${MAX_TURNS}টার মধ্যে ${scene.turns}টা টার্ন, হিস্ট্রিতে ${scene.messages}টা মেসেজ`,
  );
  const group = useBn("The task", "কাজ");
  const okText = useBn("Task can be done", "কাজ করা যায়");
  const noText = useBn("Task cannot be done", "কাজ করা যায় না");

  // Which link carries the traveller at this step.
  const apiState = step === 0 || step === 3 ? "request" : step === 1 || step === 4 || step === 5 ? "response" : "idle";
  const apiBack = apiState === "response";
  const toolState = step === 2 ? "request" : "idle";
  const looping = !doable && step >= 4 && !cap;

  const a1 = [APP.x + 78, APP.y - 30] as const;
  const b1 = [API.x - API.w - 12, API.y + 14] as const;
  const a2 = [APP.x + 96, APP.y + 22] as const;
  const b2 = [TOOL.x - TOOL.w - 12, TOOL.y + 6] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const mid1: readonly [number, number] = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2 - 24];
  const mid2: readonly [number, number] = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2 + 26];

  const apiNote = scene.stopReason ? { en: `stop_reason: ${scene.stopReason}`, bn: `stop_reason: ${scene.stopReason}` } : null;
  const linkNote = step === 0 ? { en: "task + tools", bn: "কাজ + টুল" } : step === 3 ? { en: "tool_result", bn: "tool_result" } : step === 1 ? { en: "tool_use", bn: "tool_use" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + 28} w={104} active={step === 0 || step === 3 || step === 4} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 1 || step === 4} />
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={step === 2} />

        <Link id="agent-link-api" from={a1} to={b1} state={apiState} bend={0} />
        <Link id="agent-link-tool" from={a2} to={b2} state={toolState} bend={0} />
        {!reduced && apiState !== "idle" ? <Traveller path={path1} reverse={apiBack} colour={apiBack ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && toolState === "request" ? <Traveller path={path2} colour="#d0683a" /> : null}
        {linkNote ? <Pill className="dts-hop" x={mid1[0]} y={mid1[1]} en={linkNote.en} bn={linkNote.bn} tone={step === 1 ? "green" : "paper"} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={mid2[0]} y={mid2[1]} en={`${TOOL_NAME}()`} bn={`${TOOL_NAME}()`} /> : null}

        <IsoLaptop x={APP.x} y={APP.y} active />
        <Pill x={APP.x} y={APP.y + 78} en="App · your code" bn="অ্যাপ · আপনার কোড" tone="green" />
        <Pill className="dts-hop" x={APP.x} y={APP.y - 92} en={`turns ${scene.turns} / ${MAX_TURNS}`} bn={`টার্ন ${scene.turns} / ${MAX_TURNS}`} tone={cap ? "paper" : "green"} />

        <IsoCube x={API.x} y={API.y} w={API.w} tone="violet" icon="server" active={step === 1 || step === 4} dim={cap} lines={[<SvgT key="a" en="Claude API" bn="Claude API" />, <SvgT key="b" en="model" bn="মডেল" />]} />
        {apiNote ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={apiNote.en} bn={apiNote.bn} tone={scene.stopReason === "end_turn" ? "green" : "paper"} /> : null}
        {cap ? <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en="stopped by the cap" bn="সীমায় থামানো হলো" /> : null}
        {scene.ended === "answer" ? <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en="done: answer" bn="শেষ: উত্তর" tone="green" /> : null}
        {looping ? <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en="asks again…" bn="আবার চায়…" /> : null}

        <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone="yellow" icon="server" active={step === 2} dim={step < 2} lines={[<SvgT key="a" en="Tool" bn="টুল" />, <SvgT key="b" en={TOOL_NAME} bn={TOOL_NAME} />]} />
        <Pill className="dts-hop" x={TOOL.x} y={TOOL.y - TOOL.w * 1.155 - 18} en="client tool" bn="client tool" />

        {/* The history: one cell for each message. */}
        <text x={x0} y={392} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`history · ${scene.messages} messages`} bn={`হিস্ট্রি · ${scene.messages}টা মেসেজ`} />
        </text>
        {Array.from({ length: MAX_MESSAGES }, (_, i) => {
          const role = roles[i];
          const x = x0 + i * (CELL_W + GAP);
          return <rect key={i} x={x} y={404} width={CELL_W} height={30} rx={4} fill={role ? ROLE_FILL[role] : "none"} stroke={role ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={role ? undefined : "3 3"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />;
        })}
        <text x={400} y={462} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="blue: user   orange: tool_use   green: end_turn   dashed: room left" bn="নীল: user   কমলা: tool_use   সবুজ: end_turn   ফাঁকা: জায়গা বাকি" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={doable} aria-label={okText} onClick={() => { setDoable(true); onLive(true); }}>
          <T en="Task can be done" bn="কাজ করা যায়" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!doable} aria-label={noText} onClick={() => { setDoable(false); onLive(false); }}>
          <T en="Task cannot be done" bn="কাজ করা যায় না" />
        </button>
      </div>
    </div>
  );
}
