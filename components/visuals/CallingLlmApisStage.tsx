"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { INPUT_TOKENS, barFraction, firstTextMs, hasResponse, isBroken, maxTokens, outputTokens, stopReason, tickTimes, totalMs } from "@/lib/visuals/calling-llm-apis";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const APP = { x: 130, y: 400 };
const API = { x: 620, y: 190, w: 60 };
const BAR = { x: 250, w: 500, y: 455, h: 18 };

const r2 = (n: number) => Math.round(n * 100) / 100;
const barX = (ms: number) => r2(BAR.x + BAR.w * barFraction(ms));
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Where a link starts or ends: on the edge of the shape, in the direction of the other end. */
function edge(c: readonly [number, number], toward: readonly [number, number], radius: number): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * radius), r2(c[1] + (dy / len) * radius)];
}

const APP_C: readonly [number, number] = [APP.x, APP.y - 20];
const API_C: readonly [number, number] = [API.x, API.y];
const FROM = edge(APP_C, API_C, 66);
const TO = edge(API_C, APP_C, API.w + 10);
const FORWARD = linkPath(FROM, TO);
const MID: readonly [number, number] = [r2((FROM[0] + TO[0]) / 2 + (TO[1] - FROM[1]) * -0.09), r2((FROM[1] + TO[1]) / 2 + (TO[0] - FROM[0]) * 0.09)];

/** The request and the response of one call, with a switch for the whole answer or a stream. */
export function CallingLlmApisStage({ step, reduced, onLive }: StageProps) {
  const [stream, setStream] = useState(false);
  const responded = hasResponse(step);
  const broken = isBroken(step);
  const out = outputTokens(step);
  const total = totalMs(step);
  const first = firstTextMs(stream, step);
  const ticks = tickTimes(step);
  const endX = barX(total);
  const firstX = barX(first);
  const startX = barX(firstTextMs(true, step));
  const label = useBn("A request goes to the LLM API and the response comes back, with a time bar", "একটা রিকুয়েস্ট LLM API-তে যায় আর রেসপন্স ফিরে আসে, সঙ্গে সময়ের বার");
  const group = useBn("Response mode", "রেসপন্সের ধরন");
  const wholeLabel = useBn("Whole response", "পুরো রেসপন্স");
  const streamLabel = useBn("Stream", "স্ট্রিম");
  const midState = step === 1 ? "request" : responded ? "response" : "idle";
  const midEn = step === 1 ? "POST /v1/messages" : responded ? (stream ? "SSE events" : "response") : "";
  const midBn = step === 1 ? "POST /v1/messages" : responded ? (stream ? "SSE ইভেন্ট" : "রেসপন্স") : "";
  const firstEn = `first text · ${first} ms`;
  const firstBn = `প্রথম টেক্সট · ${first} ms`;
  const totalEn = `total · ${total} ms`;
  const totalBn = `মোট · ${total} ms`;
  const firstPillX = clamp(firstX, 340, 650);
  const totalPillX = clamp(endX, 340, 650);
  const showDot = !reduced && step >= 1;
  const returning = responded;
  const staggered = !reduced && responded && stream;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + 28} w={104} active={step === 0} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 1 || (step === 2 && !stream)} />

        <Link id="llm-link" from={FROM} to={TO} state={midState} />
        {showDot ? <Traveller path={FORWARD} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {staggered
          ? [0.6, 1.2].map((delay) => (
              <circle key={delay} r="4.5" fill="#fffaf2" stroke="#4f9a58" strokeWidth="2.5">
                <animateMotion dur="1.8s" begin={`${delay}s`} repeatCount="indefinite" path={FORWARD} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
              </circle>
            ))
          : null}
        {midEn ? <Pill className="dts-hop" x={MID[0]} y={MID[1]} en={midEn} bn={midBn} /> : null}

        <IsoLaptop x={APP.x} y={APP.y} active={step === 0} />
        <Pill x={APP.x} y={APP.y + 78} en="your app" bn="আপনার অ্যাপ" tone="green" />

        <Pill x={150} y={130} en="model" bn="model (মডেল)" />
        <Pill x={150} y={170} en={`max_tokens: ${maxTokens(step)}`} bn={`max_tokens: ${maxTokens(step)}`} tone={broken ? "green" : "paper"} />
        <Pill x={150} y={210} en="messages: [user]" bn="messages: [user]" />
        {step >= 4 && stream ? <Pill className="dts-hop" x={150} y={250} en={`"stream": true`} bn={`"stream": true`} tone="green" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={440} y={55} en="header: Bearer key" bn="হেডার: Bearer key" /> : null}

        <IsoCube
          x={API.x}
          y={API.y}
          w={API.w}
          tone="yellow"
          icon="server"
          active={step === 2 || step === 3 || step === 7}
          dim={step === 0}
          lines={[<SvgT key="a" en="LLM API" bn="LLM API" />, <SvgT key="b" en="/v1/messages" bn="/v1/messages" />]}
        />
        {responded ? <Pill className="dts-hop" x={API.x} y={285} en="content: text" bn="content: টেক্সট" /> : null}
        {responded ? <Pill className="dts-hop" x={API.x} y={318} en={`usage: ${INPUT_TOKENS} in · ${out} out`} bn={`usage: ${INPUT_TOKENS} ইন · ${out} আউট`} /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={API.x} y={351} en={`stop_reason: ${stopReason(step)}`} bn={`stop_reason: ${stopReason(step)}`} tone={broken ? "paper" : "green"} /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={API.x} y={384} en="answer cut off" bn="উত্তর কেটে গেছে" /> : null}

        {step >= 1 ? (
          <g>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx="9" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
            {responded ? (
              <g>
                <rect x={BAR.x} y={BAR.y} width={r2(endX - BAR.x)} height={BAR.h} rx="9" fill="#e3d8c8" stroke="#46413b" strokeWidth="1.5" />
                {stream ? (
                  <g>
                    <rect x={startX} y={BAR.y} width={r2(endX - startX)} height={BAR.h} fill="#a9d08a" stroke="#46413b" strokeWidth="1.5" />
                    {ticks.map((t) => (
                      <line key={t} x1={barX(t)} y1={BAR.y + 3} x2={barX(t)} y2={BAR.y + BAR.h - 3} stroke="#46413b" strokeWidth="1" opacity="0.5" />
                    ))}
                  </g>
                ) : (
                  <rect x={r2(endX - 14)} y={BAR.y} width="14" height={BAR.h} rx="7" fill="#a9d08a" stroke="#46413b" strokeWidth="1.5" />
                )}
                <line x1={firstX} y1={BAR.y - 14} x2={firstX} y2={BAR.y} stroke="#1d1b18" strokeWidth="2" />
                <Pill x={firstPillX} y={420} en={firstEn} bn={firstBn} tone="green" />
                <Pill x={totalPillX} y={488} en={totalEn} bn={totalBn} />
              </g>
            ) : (
              <Pill className="dts-hop" x={BAR.x + BAR.w / 2} y={420} en="waiting for the model" bn="মডেলের অপেক্ষা" />
            )}
            <Pill x={BAR.x - 10} y={488} en="0 ms" bn="0 ms" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!stream} aria-label={wholeLabel} onClick={() => { setStream(false); onLive(false); }}>
          <T en="Whole response" bn="পুরো রেসপন্স" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={stream} aria-label={streamLabel} onClick={() => { setStream(true); onLive(true); }}>
          <T en="Stream" bn="স্ট্রিম" />
        </button>
      </div>
    </div>
  );
}
