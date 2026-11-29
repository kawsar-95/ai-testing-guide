"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  MODEL_MS,
  PAUSE_MS,
  SILENCE_DEFAULT,
  SILENCE_MAX,
  SILENCE_MIN,
  SILENCE_STEP,
  STEP_AUDIO,
  STEP_BARGE_IN,
  STEP_PAUSE,
  STEP_SILENCE,
  STEP_TOOL,
  STEP_TURN_ENDED,
  TOOL_MS,
  clampSilence,
  cutsOff,
  latencyMs,
} from "@/lib/visuals/voice-agents-turn";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** Timeline: x of time 0 (end of speech) and pixels per ms. */
const X0 = 130;
const K = 0.26;
const BAR_Y = 150;
const BAR_H = 28;
const xAt = (ms: number) => Math.round((X0 + K * ms) * 100) / 100;

const LAPTOP = { x: 100, y: 395 };
const AGENT = { x: 650, y: 400, w: 58 };
const WAVE = [10, 22, 30, 16, 34, 24, 12, 28, 18];

/** One voice turn on a time bar, with a slider for silence_duration_ms. */
export function VoiceAgentsTurnStage({ step, reduced, onLive }: StageProps) {
  const [silence, setSilence] = useState(SILENCE_DEFAULT);
  const label = useBn("Timeline of one voice turn: silence, tool, model, first audio", "একটা ভয়েস পালার টাইমলাইন: নীরবতা, টুল, মডেল, প্রথম অডিও");
  const group = useBn("Silence setting", "নীরবতার সেটিং");
  const sliderLabel = useBn("silence_duration_ms slider", "silence_duration_ms স্লাইডার");

  const total = latencyMs(silence);
  const cut = cutsOff(silence);
  const pauseStep = step >= STEP_PAUSE;
  const speaking = step === 0 || step === STEP_BARGE_IN;
  const showTick = step >= STEP_TURN_ENDED && (!pauseStep || cut);
  const showFlag = step >= STEP_AUDIO && !pauseStep;
  const segOpacity = pauseStep ? 0.45 : 1;

  const a: readonly [number, number] = [LAPTOP.x + 90, LAPTOP.y - 4];
  const b: readonly [number, number] = [AGENT.x - AGENT.w - 12, AGENT.y - 2];
  const forward = linkPath(a, b, 0.06);
  const returning = step === STEP_AUDIO;
  const linkState = speaking || pauseStep ? "request" : returning ? "response" : "idle";
  const showDot = !reduced && (speaking || returning || pauseStep);

  const caller =
    step === 0
      ? { en: "caller speaks", bn: "কলার বলছে" }
      : step === STEP_BARGE_IN
        ? { en: "caller cuts in", bn: "কলার ঢুকে পড়ে" }
        : pauseStep
          ? { en: "caller pauses", bn: "কলার থামে" }
          : { en: "caller stops", bn: "কলার থেমেছে" };

  const phase =
    step < STEP_SILENCE
      ? null
      : step === STEP_BARGE_IN
        ? { en: "cancelled", bn: "বাতিল (cancelled)", green: false }
        : pauseStep
          ? cut
            ? { en: "talks over caller", bn: "কলারের ওপর কথা" }
            : { en: "waits, then answers", bn: "অপেক্ষা, তারপর উত্তর" }
          : step === STEP_AUDIO
            ? { en: "3 · speak", bn: "3 · বলা", green: true }
            : step === STEP_TOOL
              ? { en: "2 · understand + tools", bn: "2 · বোঝা + টুল" }
              : { en: "1 · VAD", bn: "ধাপ 1 · VAD" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />

        {/* the time bar: a dashed track, then the parts of the delay */}
        <rect x={X0} y={BAR_Y - BAR_H / 2} width={xAt(SILENCE_MAX + TOOL_MS + MODEL_MS) - X0} height={BAR_H} rx="6" fill="#fffaf2" fillOpacity="0.6" stroke="#c6bbac" strokeWidth="2" strokeDasharray="5 6" />
        {step >= STEP_SILENCE ? (
          <rect x={X0} y={BAR_Y - BAR_H / 2} width={Math.round(K * silence * 100) / 100} height={BAR_H} fill="#f3c9b3" stroke="#d0683a" strokeWidth="2.2" opacity={segOpacity} />
        ) : null}
        {step >= STEP_TOOL ? (
          <rect x={xAt(silence)} y={BAR_Y - BAR_H / 2} width={Math.round(K * TOOL_MS * 100) / 100} height={BAR_H} fill="#9dbde4" stroke="#46413b" strokeWidth="2.2" opacity={segOpacity} />
        ) : null}
        {step >= STEP_AUDIO ? (
          <rect x={xAt(silence + TOOL_MS)} y={BAR_Y - BAR_H / 2} width={Math.round(K * MODEL_MS * 100) / 100} height={BAR_H} fill="#f0c460" stroke="#46413b" strokeWidth="2.2" opacity={segOpacity} />
        ) : null}
        {pauseStep ? <rect x={X0} y={BAR_Y - BAR_H / 2 - 8} width={Math.round(K * PAUSE_MS * 100) / 100} height={BAR_H + 16} rx="8" fill="none" stroke="#1d1b18" strokeWidth="2.2" strokeDasharray="6 5" /> : null}

        {/* the caller's speech as a waveform, left of the bar */}
        {WAVE.map((h, i) => {
          const gap = pauseStep && i >= 4 && i <= 6;
          const half = gap ? 2 : h / 2;
          return <line key={i} x1={26 + i * 11} x2={26 + i * 11} y1={BAR_Y - half} y2={BAR_Y + half} stroke={speaking ? "#d0683a" : "#a89d8f"} strokeWidth="5" strokeLinecap="round" />;
        })}

        {/* red tick: the end-of-turn guess */}
        {showTick ? (
          <g>
            <line x1={xAt(silence)} x2={xAt(silence)} y1={85} y2={BAR_Y + BAR_H / 2 + 6} stroke="#d0683a" strokeWidth="3" strokeLinecap="round" />
            <Pill x={xAt(silence)} y={72} en={pauseStep ? "cut off!" : "end of turn"} bn={pauseStep ? "কেটে দিল!" : "পালা শেষ"} />
          </g>
        ) : null}
        {showFlag ? (
          <g>
            <line x1={xAt(total)} x2={xAt(total)} y1={85} y2={BAR_Y + BAR_H / 2 + 6} stroke="#4f9a58" strokeWidth="3" strokeLinecap="round" />
            <Pill x={xAt(total)} y={72} en="first audio" bn="প্রথম অডিও" tone="green" />
          </g>
        ) : null}

        {/* labels: caller above-left, parts of the delay below the bar in two rows */}
        <Pill x={73} y={112} en={caller.en} bn={caller.bn} />
        {step >= STEP_SILENCE ? <Pill x={xAt(silence / 2)} y={190} en={`silence · ${silence} ms`} bn={`নীরবতা · ${silence} ms`} /> : null}
        {step >= STEP_AUDIO && !pauseStep ? <Pill x={xAt(silence + TOOL_MS + MODEL_MS / 2)} y={190} en={`model · ${MODEL_MS} ms`} bn={`মডেল · ${MODEL_MS} ms`} /> : null}
        {step >= STEP_TOOL && !pauseStep ? <Pill x={xAt(silence + TOOL_MS / 2)} y={226} en={`tool · ${TOOL_MS} ms`} bn={`টুল · ${TOOL_MS} ms`} /> : null}
        {pauseStep ? <Pill x={xAt(PAUSE_MS / 2)} y={226} en={`pause · ${PAUSE_MS} ms`} bn={`বিরতি · ${PAUSE_MS} ms`} /> : null}

        {/* the delay: a bracket from the end of speech to first audio */}
        {showFlag ? (
          <g>
            <path d={`M${X0} 258V278M${xAt(total)} 258V278M${X0} 268H${xAt(total)}`} fill="none" stroke="#46413b" strokeWidth="2" strokeLinecap="round" />
            <Pill x={xAt(total / 2)} y={268} en={`delay · ${total} ms`} bn={`দেরি · ${total} ms`} tone="green" />
          </g>
        ) : null}

        {/* caller and agent, with the audio link between them */}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={speaking || pauseStep} />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.7} active={step >= STEP_SILENCE && step <= STEP_AUDIO} />
        <Link id="vat-link" from={a} to={b} state={linkState} bend={0.06} />
        {showDot ? <Traveller path={forward} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={speaking || pauseStep} />
        <Pill x={LAPTOP.x} y={473} en="caller · phone" bn="কলার · ফোন" tone="green" />
        <IsoCube
          x={AGENT.x}
          y={AGENT.y}
          w={AGENT.w}
          tone="yellow"
          icon="server"
          active={step >= STEP_SILENCE && step <= STEP_AUDIO}
          lines={[<SvgT key="a" en="Voice" bn="ভয়েস" />, <SvgT key="b" en="agent" bn="এজেন্ট" />]}
        />
        {phase ? <Pill x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 22} en={phase.en} bn={phase.bn} tone={"green" in phase && phase.green ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Silence setting" bn="নীরবতার সেটিং" /> · {silence} ms
          </span>
          <input
            type="range"
            min={SILENCE_MIN}
            max={SILENCE_MAX}
            step={SILENCE_STEP}
            value={silence}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampSilence(Number(e.target.value));
              setSilence(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
