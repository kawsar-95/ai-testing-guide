"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_THRESHOLD,
  INTENTS,
  answeredRate,
  exitBarFrom,
  exitFor,
  fallbackRate,
  handoffRateAt,
  intentAccuracy,
  overallAccuracy,
  totalUtterances,
  type ExitId,
} from "@/lib/visuals/virtual-assistant-testing";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text2 = { en: string; bn: string };

const LAPTOP = { x: 100, y: 170 };
const ASSISTANT = { x: 340, y: 170, w: 58 };
const EXIT_X = 620;
const EXIT_W = 46;
const EXITS: readonly { id: ExitId; y: number; tone: Tone; icon: IconName; name: Text2; rate: Text2; link: Text2 }[] = [
  { id: "intent", y: 85, tone: "blue", icon: "tick", name: { en: "Intent", bn: "Intent" }, rate: { en: "answered", bn: "উত্তর দেওয়া" }, link: { en: "match", bn: "মেলে" } },
  { id: "fallback", y: 205, tone: "yellow", icon: "change", name: { en: "Fallback", bn: "ফলব্যাক" }, rate: { en: "fallback rate", bn: "ফলব্যাক হার" }, link: { en: "unclear", bn: "অস্পষ্ট" } },
  { id: "human", y: 325, tone: "violet", icon: "user", name: { en: "Human", bn: "মানুষ" }, rate: { en: "handoff rate", bn: "হ্যান্ডঅফ হার" }, link: { en: "escalate", bn: "escalate" } },
];

const UTTERANCE: readonly Text2[] = [
  { en: "cancel my plan", bn: "cancel my plan" },
  { en: "cancel my plan", bn: "cancel my plan" },
  { en: "it broke again", bn: "it broke again" },
  { en: "I want a human", bn: "I want a human" },
  { en: "90 test utterances", bn: "90টি test বার্তা" },
  { en: "90 test utterances", bn: "90টি test বার্তা" },
  { en: "I am being harassed", bn: "I am being harassed" },
  { en: "return window?", bn: "return window?" },
];

/** The note under the Assistant cube at each step. */
const NOTE: readonly (Text2 | null)[] = [
  null,
  { en: "intent: cancel", bn: "intent: cancel" },
  { en: "unclear: ask", bn: "অস্পষ্ট: প্রশ্ন" },
  { en: "hands over context", bn: "context তুলে দেয়" },
  null,
  null,
  { en: "never escalates", bn: "কখনো escalate নয়" },
  { en: "escalates all", bn: "সব escalate করে" },
];

const TRACK_X = 150;
const TRACK_W = 200;

/** The rate bar of one row: a track, a fill and a number. */
function Bar({ x, y, w, pctValue, bad, reduced }: { x: number; y: number; w: number; pctValue: number; bad: boolean; reduced: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={14} rx={7} fill="#f4ece0" stroke="#46413b" strokeWidth={1.5} />
      <rect x={x} y={y} width={Math.max(0, (w * pctValue) / 100)} height={14} rx={7} fill={bad ? "#d0683a" : "#4f9a58"} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "width 300ms ease" }} />
    </g>
  );
}

/** The assistant and its three exits, with a rate for each, and a threshold slider. */
export function VirtualAssistantTestingStage({ step, reduced, onLive }: StageProps) {
  const [tenths, setTenths] = useState(Math.round(DEFAULT_THRESHOLD * 10));
  const threshold = tenths / 10;
  const active = exitFor(step);
  const s = Math.max(0, Math.min(step, UTTERANCE.length - 1));
  const note = NOTE[s] ?? null;
  const utterance = UTTERANCE[s] ?? UTTERANCE[0]!;
  const showBars = step >= 4;
  const billing = intentAccuracy("billing");
  const cancel = intentAccuracy("cancel");
  const overall = overallAccuracy();

  const label = useBn(
    `A virtual assistant with three exits: intent, fallback and human handoff, threshold ${threshold.toFixed(1)}`,
    `তিনটা পথসহ একটা virtual assistant: intent, fallback ও মানুষের handoff, threshold ${threshold.toFixed(1)}`,
  );
  const group = useBn("Confidence threshold", "কনফিডেন্স থ্রেশহোল্ড");
  const sliderLabel = useBn("Confidence threshold (0.3 to 0.9)", "কনফিডেন্স থ্রেশহোল্ড (০.৩ থেকে ০.৯)");
  const tester = useBn("tester", "টেস্টার");

  const a0 = [LAPTOP.x + 88, LAPTOP.y + 4] as const;
  const b0 = [ASSISTANT.x - ASSISTANT.w - 10, ASSISTANT.y] as const;
  const path0 = linkPath(a0, b0, 0);
  const start = [ASSISTANT.x + ASSISTANT.w + 10, ASSISTANT.y] as const;

  const rateOf = (id: ExitId): number => (id === "intent" ? answeredRate(threshold) : id === "fallback" ? fallbackRate(threshold) : handoffRateAt(step, threshold));
  const humanBad = step === 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 3 || step >= 6} />
        <Tile x={ASSISTANT.x} y={ASSISTANT.y + ASSISTANT.w * 0.75} w={ASSISTANT.w * 1.55} active />
        {EXITS.map((e) => (
          <Tile key={e.id} x={EXIT_X} y={e.y + EXIT_W * 0.75} w={EXIT_W * 1.55} active={active === e.id} />
        ))}

        <Link id="vat-link-in" from={a0} to={b0} state="request" bend={0} />
        {!reduced ? <Traveller path={path0} colour="#d0683a" /> : null}

        {EXITS.map((e) => {
          const end = [EXIT_X - EXIT_W - 10, e.y] as const;
          const on = active === e.id;
          const never = step === 6 && e.id === "human";
          const state = on ? "request" : never ? "skipped" : "idle";
          const path = linkPath(start, end, 0.1);
          const cx = (start[0] + end[0]) / 2 - (end[1] - start[1]) * 0.1;
          const cy = (start[1] + end[1]) / 2 + (end[0] - start[0]) * 0.1;
          const mid: readonly [number, number] = [0.25 * start[0] + 0.5 * cx + 0.25 * end[0], 0.25 * start[1] + 0.5 * cy + 0.25 * end[1]];
          return (
            <g key={e.id}>
              <Link id={`vat-link-${e.id}`} from={start} to={end} state={state} bend={0.1} />
              {!reduced && on ? <Traveller path={path} colour="#d0683a" /> : null}
              {on ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={e.link.en} bn={e.link.bn} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester" bn={tester} tone="green" />
        <Pill className="dts-hop" x={215} y={66} en={utterance.en} bn={utterance.bn} />

        <IsoCube x={ASSISTANT.x} y={ASSISTANT.y} w={ASSISTANT.w} tone="yellow" icon="server" active lines={[<SvgT key="a" en="Assistant" bn="সহকারী" />]} />
        {note ? <Pill className="dts-hop" x={ASSISTANT.x} y={ASSISTANT.y + ASSISTANT.w * 1.155 + 24} en={note.en} bn={note.bn} tone={step === 7 || step === 6 ? "paper" : "green"} /> : null}

        {EXITS.map((e) => {
          const dim = (step >= 1 && step <= 3 && active !== e.id) || (step === 6 && e.id !== "human") || (step === 7 && e.id !== "human");
          const barOn = step >= exitBarFrom(e.id);
          const value = rateOf(e.id);
          const bad = e.id === "human" && humanBad;
          return (
            <g key={e.id}>
              <IsoCube x={EXIT_X} y={e.y} w={EXIT_W} tone={e.tone} icon={e.icon} active={active === e.id} dim={dim} lines={[<SvgT key="a" en={e.name.en} bn={e.name.bn} />]} />
              {barOn ? (
                <g>
                  <text x={676} y={e.y - 10} fontSize="13" fontWeight="800" fill={bad ? "#d0683a" : "#1d1b18"}>
                    <SvgT en={`${value}%`} bn={`${value}%`} />
                  </text>
                  <Bar x={676} y={e.y - 3} w={104} pctValue={value} bad={bad} reduced={reduced} />
                  <text x={676} y={e.y + 26} fontSize="11" fontWeight="600" fill="#34302b">
                    <SvgT en={e.rate.en} bn={e.rate.bn} />
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {showBars ? (
          <g>
            <text x={40} y={326} fontSize="12" fontWeight="800" fill="#1d1b18">
              <SvgT en="accuracy per intent" bn="intent অনুযায়ী accuracy" />
            </text>
            {INTENTS.map((it, i) => {
              const y = 352 + i * 44;
              const value = intentAccuracy(it.id);
              const bad = it.id === "cancel";
              return (
                <g key={it.id}>
                  <text x={40} y={y + 12} fontSize="12" fontWeight="700" fill="#1d1b18">
                    <SvgT en={`${it.id} · ${it.utterances}`} bn={`${it.id} · ${it.utterances}`} />
                  </text>
                  <Bar x={TRACK_X} y={y} w={TRACK_W} pctValue={value} bad={bad} reduced={reduced} />
                  <text x={TRACK_X + TRACK_W + 10} y={y + 12} fontSize="13" fontWeight="800" fill={bad ? "#d0683a" : "#1d1b18"}>
                    <SvgT en={`${value}%`} bn={`${value}%`} />
                  </text>
                </g>
              );
            })}
            {step >= 5 ? (
              <g>
                <text x={40} y={440} fontSize="12" fontWeight="700" fill="#1d1b18">
                  <SvgT en={`overall · ${totalUtterances()}`} bn={`মোট · ${totalUtterances()}`} />
                </text>
                <Bar x={TRACK_X} y={428} w={TRACK_W} pctValue={overall} bad={false} reduced={reduced} />
                <text x={TRACK_X + TRACK_W + 10} y={440} fontSize="13" fontWeight="800" fill="#1d1b18">
                  <SvgT en={`${overall}%`} bn={`${overall}%`} />
                </text>
                <Pill className="dts-hop" x={480} y={434} en="looks fine" bn="ঠিক দেখায়" tone="green" />
                <Pill className="dts-hop" x={480} y={390} en="only 10 utterances" bn="মাত্র 10টি বার্তা" />
              </g>
            ) : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Threshold" bn="থ্রেশহোল্ড" /> {threshold.toFixed(1)}
          </span>
          <input
            type="range"
            min={3}
            max={9}
            step={1}
            value={tenths}
            aria-label={sliderLabel}
            onChange={(ev) => {
              const next = Number(ev.currentTarget.value);
              setTenths(next);
              onLive(next / 10);
            }}
          />
        </label>
      </div>
    </div>
  );
}
