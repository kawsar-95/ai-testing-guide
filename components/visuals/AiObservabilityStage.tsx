"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHAT_SECONDS, INPUT_TOKENS, TOOL_SECONDS, TOTAL_SECONDS, formatTokens, spanCount } from "@/lib/visuals/ai-observability";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 170 };
const ROOT = { x: 320, y: 200, w: 54 };
const CHAT = { x: 620, y: 105, w: 52 };
const TOOL = { x: 620, y: 350, w: 52 };

const hOf = (w: number) => w * 1.155;

/** One trace of one slow request: a root span, a chat span and an execute_tool span. */
export function AiObservabilityStage({ step, reduced, onLive }: StageProps) {
  const [recording, setRecording] = useState(false);
  const count = spanCount(step);
  const hasChat = step >= 1;
  const hasTool = step >= 3;
  const slow = step >= 5;
  const showText = recording && step >= 2;

  const label = useBn(`Trace of one request with ${count} spans`, `একটা রিকুয়েস্টের ট্রেস, ${count}টি স্প্যান`);
  const group = useBn("Prompt text", "প্রম্পট টেক্সট");
  const offLabel = useBn("Do not record text", "টেক্সট রেকর্ড নয়");
  const onLabel = useBn("Record prompt and answer text", "প্রম্পট ও উত্তরের টেক্সট রেকর্ড");

  const a0 = [LAPTOP.x + 90, LAPTOP.y + 14] as const;
  const b0 = [ROOT.x - ROOT.w - 8, ROOT.y - 10] as const;
  const a1 = [ROOT.x + ROOT.w + 8, ROOT.y - 20] as const;
  const b1 = [CHAT.x - CHAT.w - 8, CHAT.y + 10] as const;
  const a2 = [ROOT.x + ROOT.w + 8, ROOT.y + 20] as const;
  const b2 = [TOOL.x - TOOL.w - 8, TOOL.y - 10] as const;
  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m1 = mid(a1, b1);
  const m2 = mid(a2, b2);

  const chatState = step === 1 ? "request" : hasChat ? "response" : "idle";
  const toolState = step === 3 ? "request" : hasTool ? "response" : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={ROOT.x} y={ROOT.y + ROOT.w * 0.75} w={ROOT.w * 1.55} active={step === 0} />
        <Tile x={CHAT.x} y={CHAT.y + CHAT.w * 0.75} w={CHAT.w * 1.55} active={step === 1 || step === 2} />
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={step >= 3 && step <= 5} />

        <Link id="obs-link-in" from={a0} to={b0} state="request" bend={0} />
        <Link id="obs-link-chat" from={a1} to={b1} state={chatState} bend={0} />
        <Link id="obs-link-tool" from={a2} to={b2} state={toolState} bend={0} />
        {!reduced && step === 0 ? <Traveller path={linkPath(a0, b0, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={linkPath(a1, b1, 0)} colour="#d0683a" /> : null}
        {!reduced && step >= 3 && step <= 4 ? <Traveller path={linkPath(a2, b2, 0)} colour="#d0683a" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={m1[0]} y={m1[1] - 8} en={`${CHAT_SECONDS} s`} bn={`${CHAT_SECONDS} s`} /> : null}
        {hasTool ? <Pill className="dts-hop" x={m2[0]} y={m2[1] + 6} en={`${TOOL_SECONDS} s`} bn={`${TOOL_SECONDS} s`} tone={slow ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="user request" bn="ব্যবহারকারীর রিকুয়েস্ট" tone="green" />

        <IsoCube x={ROOT.x} y={ROOT.y} w={ROOT.w} tone="yellow" icon="steps" active={step === 0} lines={[<SvgT key="a" en="Request" bn="রিকুয়েস্ট" />, <SvgT key="b" en="root span" bn="রুট স্প্যান" />]} />
        <Pill className="dts-hop" x={ROOT.x} y={ROOT.y - hOf(ROOT.w) - 18} en={`trace · ${count} spans`} bn={`ট্রেস · ${count} স্প্যান`} />
        {hasTool ? <Pill className="dts-hop" x={ROOT.x} y={ROOT.y + hOf(ROOT.w) + 22} en={`total ${TOTAL_SECONDS} s`} bn={`মোট ${TOTAL_SECONDS} s`} /> : null}
        {showText ? <Pill className="dts-hop" x={ROOT.x} y={ROOT.y + hOf(ROOT.w) + 54} en="gen_ai.input.messages" bn="gen_ai.input.messages" /> : null}
        {showText ? <Pill className="dts-hop" x={ROOT.x} y={ROOT.y + hOf(ROOT.w) + 86} en="may hold personal data" bn="ব্যক্তিগত ডেটা থাকতে পারে" /> : null}

        {hasChat ? (
          <g>
            <IsoCube x={CHAT.x} y={CHAT.y} w={CHAT.w} tone="blue" icon="globe" active={step === 1 || step === 2} lines={[<SvgT key="a" en="chat" bn="chat" />, <SvgT key="b" en="span" bn="স্প্যান" />]} />
            <Pill className="dts-hop" x={CHAT.x} y={CHAT.y - hOf(CHAT.w) - 18} en="chat claude-sonnet-5-5" bn="chat claude-sonnet-5-5" />
            {step >= 2 ? <Pill className="dts-hop" x={CHAT.x} y={CHAT.y + hOf(CHAT.w) + 22} en={`input_tokens · ${formatTokens(INPUT_TOKENS)}`} bn={`input_tokens · ${formatTokens(INPUT_TOKENS)}`} tone={slow ? "green" : "paper"} /> : null}
            {step >= 2 && step < 5 ? <Pill className="dts-hop" x={CHAT.x} y={CHAT.y + hOf(CHAT.w) + 54} en="finish_reasons" bn="finish_reasons" /> : null}
            {slow ? <Pill className="dts-hop" x={CHAT.x} y={CHAT.y + hOf(CHAT.w) + 54} en="full ticket history" bn="টিকিটের পুরো ইতিহাস" /> : null}
          </g>
        ) : null}

        {hasTool ? (
          <g>
            <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone={slow ? "yellow" : "violet"} icon="server" active={step >= 3 && step <= 5} lines={[<SvgT key="a" en="tool" bn="টুল" />, <SvgT key="b" en="span" bn="স্প্যান" />]} />
            <Pill className="dts-hop" x={TOOL.x} y={TOOL.y - hOf(TOOL.w) - 18} en="execute_tool" bn="execute_tool" />
            {step >= 4 ? <Pill className="dts-hop" x={TOOL.x} y={TOOL.y + hOf(TOOL.w) + 22} en="all retries inside" bn="সব রিট্রাই ভেতরে" /> : null}
            {slow ? <Pill className="dts-hop" x={TOOL.x} y={TOOL.y + hOf(TOOL.w) + 54} en={`slow step · ${TOOL_SECONDS} s`} bn={`ধীর ধাপ · ${TOOL_SECONDS} s`} tone="green" /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!recording} aria-label={offLabel} onClick={() => { setRecording(false); onLive(false); }}>
          <T en="Text off" bn="টেক্সট বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={recording} aria-label={onLabel} onClick={() => { setRecording(true); onLive(true); }}>
          <T en="Text on" bn="টেক্সট চালু" />
        </button>
      </div>
    </div>
  );
}
