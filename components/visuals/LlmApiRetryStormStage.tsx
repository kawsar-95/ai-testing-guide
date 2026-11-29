"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CLIENT_TIMEOUT_S,
  PROVIDER_TIMEOUT_S,
  STATUS_CODES,
  STREAM_EVENTS,
  TIMELINE_S,
  backoffWait,
  litCodes,
  panelFor,
  sentTimes,
  statusFor,
  totalRequests,
  windowSeconds,
  type RetryStyle,
} from "@/lib/visuals/llm-api-retry-storm";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 205 };
const API = { x: 670, y: 200, w: 60 };
const A: readonly [number, number] = [LAPTOP.x + 92, LAPTOP.y + 4];
const B: readonly [number, number] = [API.x - API.w - 10, API.y];
const MID: readonly [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
const PATH = linkPath(A, B, 0);

const AXIS_X0 = 130;
const AXIS_W = 540;
const AXIS_Y = 434;
const tx = (t: number) => AXIS_X0 + (t * AXIS_W) / TIMELINE_S;

const RUST = "#d0683a";
const GREEN = "#4f9a58";
const INK = "#1d1b18";

/** Four dots in a row on the link: the naive loop sending again and again. */
function Burst({ path }: { path: string }) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r="6" fill="#fffaf2" stroke={RUST} strokeWidth="3">
          <animateMotion dur="1.2s" begin={`-${(i * 0.3).toFixed(1)}s`} repeatCount="indefinite" path={path} calcMode="linear" />
        </circle>
      ))}
    </>
  );
}

/** One status code of the page's table. Lit: amber if it can be retried, rust if it never is. */
function Code({ x, y, code, lit, retry }: { x: number; y: number; code: number; lit: boolean; retry: boolean }) {
  const fill = !lit ? "#fffaf2" : retry ? "#f0c460" : RUST;
  return (
    <g>
      <rect x={x - 26 + 1.5} y={y - 13 + 2.5} width={52} height={26} rx={7} fill={INK} opacity={lit ? 1 : 0.25} />
      <rect x={x - 26} y={y - 13} width={52} height={26} rx={7} fill={fill} stroke={lit ? INK : "#c6bbac"} strokeWidth={2} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={lit && !retry ? "#fffaf2" : lit ? INK : "#8a8176"}>
        {code}
      </text>
    </g>
  );
}

/** A 429, then a retry loop: one request, or a flood, or a few spaced out; then a cut stream and the timeouts. */
export function LlmApiRetryStormStage({ step, reduced, onLive }: StageProps) {
  const [style, setStyle] = useState<RetryStyle>("naive");
  const panel = panelFor(step);
  const lit = litCodes(step);
  const status = statusFor(step);
  const looping = step === 3 || step === 4;
  const times = step >= 3 ? sentTimes(style) : [0];
  const count = totalRequests(style);
  const span = windowSeconds(style);
  const naive = style === "naive";

  const label = useBn(`A ${status} status and the retry loop, ${style}`, `${status} স্ট্যাটাস আর retry loop, ${naive ? "অপেক্ষাহীন" : "backoff"}`);
  const group = useBn("Retry style", "চেষ্টার ধরন");
  const naiveLabel = useBn("No wait", "অপেক্ষা ছাড়া");
  const backoffLabel = useBn("Backoff", "ব্যাকঅফ (backoff)");

  const linkState = step === 0 || step === 5 ? "response" : step === 1 ? "skipped" : step === 6 ? "idle" : "request";
  const rule = step === 1 ? "never" : step === 0 || step === 5 ? null : looping && naive ? "naive" : "backoff";

  const pillAbove: { en: string; bn: string } | null =
    step === 0 ? { en: "request", bn: "অনুরোধ" }
    : step === 1 ? { en: "no retry", bn: "চেষ্টা নয়" }
    : step === 2 ? { en: "slow down", bn: "ধীরে করুন" }
    : looping ? { en: `${count} requests · ${span} s`, bn: `${count}টা অনুরোধ · ${span} s` }
    : step === 5 ? { en: "partial answer", bn: "অর্ধেক উত্তর" }
    : { en: "client gives up first", bn: "client আগে থামে" };
  const pillBelow: { en: string; bn: string } | null =
    step === 0 ? { en: "200 OK", bn: "200 ঠিক" }
    : step === 1 ? { en: "400 / 401", bn: "400 / 401" }
    : step <= 4 ? { en: "429", bn: "429" }
    : step === 5 ? { en: "200 · stream", bn: "200 · স্ট্রিম" }
    : null;

  const dots =
    step === 0 ? <Traveller path={PATH} reverse colour={GREEN} />
    : step === 2 ? <Traveller path={PATH} reverse colour={RUST} />
    : step === 3 || step === 4 ? (naive ? <Burst path={PATH} /> : <Traveller path={PATH} colour={RUST} />)
    : step === 5 ? <Traveller path={PATH} colour={GREEN} />
    : null;

  const squares: { key: string; x: number; y: number }[] = [];
  times.forEach((t, i) => {
    if (naive && step >= 3) {
      squares.push({ key: `n${i}`, x: tx(t) - 17 + (i % 5) * 7, y: AXIS_Y - 2 - (Math.floor(i / 5) + 1) * 7 });
    } else {
      squares.push({ key: `b${i}`, x: tx(t) - 3, y: AXIS_Y - 9 });
    }
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 5} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step >= 2 && step <= 4} />

        {/* The status codes of the page's table. */}
        {STATUS_CODES.map((s, i) => (
          <Code key={s.code} x={400 + (i - 2.5) * 66} y={50} code={s.code} lit={lit.includes(s.code)} retry={s.retry} />
        ))}
        {rule === "never" ? <Pill className="dts-hop" x={400} y={92} en="never retry" bn="কখনো আবার নয়" /> : null}
        {rule === "naive" ? <Pill className="dts-hop" x={400} y={92} en="retry · no wait" bn="চেষ্টা · অপেক্ষা নেই" /> : null}
        {rule === "backoff" ? <Pill className="dts-hop" x={400} y={92} en="retry with backoff" bn="backoff দিয়ে চেষ্টা" tone="green" /> : null}

        <Link id="retry-link" from={A} to={B} state={linkState} bend={0} />
        {!reduced ? dots : null}
        {pillAbove ? <Pill className="dts-hop" x={MID[0]} y={MID[1] - 30} en={pillAbove.en} bn={pillAbove.bn} tone={looping && !naive ? "green" : "paper"} /> : null}
        {pillBelow ? <Pill className="dts-hop" x={MID[0]} y={MID[1] + 30} en={pillBelow.en} bn={pillBelow.bn} tone={step === 0 || step === 5 ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 5} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="your app" bn="আপনার অ্যাপ" tone="green" />
        {step === 5 ? <Pill className="dts-hop" x={LAPTOP.x} y={112} en="flagged" bn="চিহ্নিত" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={LAPTOP.x} y={112} en="gives up · 30 s" bn="থামে · 30 s" tone="green" /> : null}

        <IsoCube
          x={API.x}
          y={API.y}
          w={API.w}
          tone="violet"
          icon="server"
          active={step >= 2 && step <= 4}
          lines={[<SvgT key="a" en="LLM API" bn="LLM API" />, <SvgT key="b" en={status} bn={status} />]}
        />
        {step === 6 ? <Pill className="dts-hop" x={API.x} y={API.y + 110} en="gives up · 60 s" bn="থামে · 60 s" /> : null}

        {/* Lower half: requests over time, the cut stream, or the two timeouts. */}
        {panel === "requests" ? (
          <g>
            {step >= 3 ? <rect x={tx(0)} y={352} width={tx(1) - tx(0)} height={AXIS_Y - 352} fill={RUST} opacity={0.1} /> : null}
            <text x={AXIS_X0 + AXIS_W} y={352} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="requests over time" bn="সময়ের সাথে অনুরোধ" />
            </text>
            <path d={`M${AXIS_X0} ${AXIS_Y}H${AXIS_X0 + AXIS_W}`} stroke="#46413b" strokeWidth="2" strokeLinecap="round" />
            {[0, 1, 4, 8].map((t) => (
              <g key={t}>
                <path d={`M${tx(t)} ${AXIS_Y}v6`} stroke="#46413b" strokeWidth="2" />
                <text x={tx(t)} y={AXIS_Y + 22} textAnchor="middle" fontSize="12" fill="#34302b">
                  <SvgT en={`${t} s`} bn={`${t} s`} />
                </text>
              </g>
            ))}
            {squares.map((q) => (
              <rect key={q.key} x={q.x} y={q.y} width={6} height={6} rx={1} fill={RUST} />
            ))}
            {step >= 3 && !naive
              ? times.slice(1).map((t, k) => (
                  <Pill key={t} className="dts-hop" x={(tx(times[k]) + tx(t)) / 2} y={AXIS_Y - 40} en={`${backoffWait(k + 1)} s`} bn={`${backoffWait(k + 1)} s`} tone="green" />
                ))
              : null}
          </g>
        ) : null}

        {panel === "stream" ? (
          <g>
            <text x={AXIS_X0} y={352} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="events →" bn="ইভেন্ট →" />
            </text>
            {STREAM_EVENTS.map((e, i) => (
              <g key={e}>
                <rect x={140 + i * 80} y={366} width={60} height={38} rx={8} fill="#cfe3b2" stroke="#46413b" strokeWidth="2" />
                <text x={170 + i * 80} y={390} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
                  {e}
                </text>
              </g>
            ))}
            <rect x={300} y={366} width={60} height={38} rx={8} fill="none" stroke={RUST} strokeWidth="2.5" strokeDasharray="5 5" />
            <text x={330} y={391} textAnchor="middle" fontSize="18" fontWeight="800" fill={RUST}>
              ✗
            </text>
            <rect x={380} y={366} width={60} height={38} rx={8} fill="none" stroke="#c6bbac" strokeWidth="2" strokeDasharray="5 5" />
            <text x={410} y={390} textAnchor="middle" fontSize="15" fontWeight="800" fill="#8a8176">
              C
            </text>
            <rect x={490} y={366} width={60} height={38} rx={8} fill="none" stroke="#c6bbac" strokeWidth="2" strokeDasharray="5 5" />
            <text x={520} y={390} textAnchor="middle" fontSize="13" fontWeight="800" fill="#8a8176">
              <SvgT en="end" bn="শেষ" />
            </text>
            <Pill className="dts-hop" x={330} y={438} en="network drops" bn="নেটওয়ার্ক কাটে" />
            <Pill className="dts-hop" x={520} y={438} en="no end marker" bn="শেষ চিহ্ন নেই" />
          </g>
        ) : null}

        {panel === "timeouts" ? (
          <g>
            <text x={AXIS_X0} y={358} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="client timeout" bn="client timeout" />
            </text>
            <rect x={AXIS_X0} y={366} width={(CLIENT_TIMEOUT_S * AXIS_W) / PROVIDER_TIMEOUT_S} height={20} rx={5} fill={GREEN} stroke="#46413b" strokeWidth="2" />
            <text x={AXIS_X0 + (CLIENT_TIMEOUT_S * AXIS_W) / PROVIDER_TIMEOUT_S + 8} y={381} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`${CLIENT_TIMEOUT_S} s`} bn={`${CLIENT_TIMEOUT_S} s`} />
            </text>
            <Pill className="dts-hop" x={570} y={376} en="user sees an error" bn="ব্যবহারকারী error দেখেন" tone="green" />
            <text x={AXIS_X0} y={412} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="provider timeout" bn="provider timeout" />
            </text>
            <rect x={AXIS_X0} y={420} width={AXIS_W} height={20} rx={5} fill="#f0c460" stroke="#46413b" strokeWidth="2" />
            <text x={AXIS_X0 + AXIS_W + 8} y={435} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`${PROVIDER_TIMEOUT_S} s`} bn={`${PROVIDER_TIMEOUT_S} s`} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={naive} aria-label={naiveLabel} onClick={() => { setStyle("naive"); onLive("naive"); }}>
          <T en="No wait" bn="অপেক্ষা ছাড়া" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!naive} aria-label={backoffLabel} onClick={() => { setStyle("backoff"); onLive("backoff"); }}>
          <T en="Backoff" bn="ব্যাকঅফ (backoff)" />
        </button>
      </div>
    </div>
  );
}
