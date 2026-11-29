"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_TOKENS, TTFT_MS, WEIGHTS, generationMs, longFraction, longRequestPercent, longTokenPercent, seconds, stripPattern, totalMs, type Kind } from "@/lib/visuals/ai-load-testing";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 150 };
const SERVER = { x: 470, y: 140, w: 52 };
const SMALL = { x: 680, y: 140, w: 44 };

const X0 = 150;
const PX_PER_MS = 0.056;
const ROW: Record<Kind, { y: number; h: number }> = { short: { y: 300, h: 22 }, long: { y: 365, h: 22 } };
const SHARE_X = 150;
const SHARE_W = 580;

const xAt = (ms: number) => Math.round((X0 + ms * PX_PER_MS) * 100) / 100;

/** The two request rows of the time line, and the share bars below them. */
export function AiLoadTestingStage({ step, reduced, onLive }: StageProps) {
  const [mix, setMix] = useState(true);
  const label = useBn("Time line of a short and a long request, with the first token and the end marked", "একটা ছোট ও একটা লম্বা অনুরোধের টাইমলাইন, প্রথম token আর শেষ চিহ্নিত");
  const group = useBn("Requests in the test", "টেস্টের অনুরোধ");
  const shortOnly = useBn("Short only", "শুধু ছোট");
  const weighted = useBn("Weighted mix", "ওজনযুক্ত মিশ্রণ");

  const showLong = step >= 2;
  const dimLong = step >= 3 && !mix;
  const split = step >= 1;
  const showEnd = step >= 2;
  const showStrip = step >= 3;
  const showShares = step >= 4;
  const cut = step === 5;
  const fallback = step >= 6;
  const answering = step !== 0 && step !== 3;
  const motion = reduced ? undefined : { transition: "opacity 300ms ease" };

  const a = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b = [SERVER.x - SERVER.w - 12, SERVER.y] as const;
  const path = linkPath(a, b, 0);
  const a2 = [SERVER.x + SERVER.w + 12, SERVER.y] as const;
  const b2 = [SMALL.x - SMALL.w - 12, SMALL.y] as const;
  const path2 = linkPath(a2, b2, 0);
  const strip = stripPattern(mix);
  const stripEn = mix ? `${WEIGHTS.short} short + ${WEIGHTS.long} long` : `${WEIGHTS.short + WEIGHTS.long} short`;
  const stripBn = mix ? `${WEIGHTS.short} ছোট + ${WEIGHTS.long} লম্বা` : `${WEIGHTS.short + WEIGHTS.long} ছোট`;
  const reqPct = longRequestPercent(mix);
  const tokPct = longTokenPercent(mix);

  const bars: readonly Kind[] = showLong ? ["short", "long"] : ["short"];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 3} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active />
        {fallback ? <Tile x={SMALL.x} y={SMALL.y + SMALL.w * 0.75} w={SMALL.w * 1.55} active /> : null}

        <Link id="alt-link-in" from={a} to={b} state={answering ? "response" : "request"} bend={0} />
        {!reduced ? <Traveller path={path} reverse={answering} colour={answering ? "#4f9a58" : "#d0683a"} /> : null}
        <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={a[1] - 24} en={step >= 3 ? "questions" : "question"} bn="প্রশ্ন" />

        {fallback ? (
          <g>
            <Link id="alt-link-out" from={a2} to={b2} state="request" bend={0} />
            {!reduced ? <Traveller path={path2} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en="fallback" bn="ফলব্যাক" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="users" bn="ব্যবহারকারী" tone="green" />

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="violet" icon="server" active lines={[<SvgT key="a" en="LLM" bn="LLM" />, <SvgT key="b" en="endpoint" bn="এন্ডপয়েন্ট" />]} />
        <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={step >= 2 ? `max_tokens ${MAX_TOKENS.short} / ${MAX_TOKENS.long}` : `max_tokens ${MAX_TOKENS.short}`} bn={step >= 2 ? `max_tokens ${MAX_TOKENS.short} / ${MAX_TOKENS.long}` : `max_tokens ${MAX_TOKENS.short}`} />
        {cut ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + 86} en="stop: max_tokens" bn="থামা: max_tokens" /> : null}

        {fallback ? (
          <g>
            <IsoCube x={SMALL.x} y={SMALL.y} w={SMALL.w} tone="yellow" icon="server" lines={[<SvgT key="a" en="Smaller" bn="ছোট" />, <SvgT key="b" en="model" bn="মডেল" />]} />
            <Pill className="dts-hop" x={SMALL.x} y={SMALL.y + 82} en="still 200 OK" bn="তবু 200 OK" tone="green" />
          </g>
        ) : null}

        {showStrip ? (
          <g>
            {strip.map((isLong, i) => {
              const cx = 189 + i * 18;
              return isLong ? (
                <rect key={i} x={cx - 7} y={206} width={14} height={22} rx={3} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
              ) : (
                <rect key={i} x={cx - 5} y={218} width={10} height={10} rx={2} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
              );
            })}
            <Pill className="dts-hop" x={288} y={252} en={stripEn} bn={stripBn} />
          </g>
        ) : null}

        <text x={740} y={286} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="time →" bn="সময় →" />
        </text>

        {bars.map((kind) => {
          const r = ROW[kind];
          const total = totalMs(kind);
          const first = xAt(TTFT_MS);
          const end = xAt(total);
          const dim = kind === "long" && dimLong;
          const isCut = kind === "long" && cut;
          const mid = r.y + r.h / 2;
          return (
            <g key={kind} opacity={dim ? 0.3 : 1} style={motion}>
              <text x={24} y={mid + 4} fontSize="12" fontWeight="700" fill="#34302b">
                <SvgT en={kind === "short" ? `short · ${MAX_TOKENS.short}` : `long · ${MAX_TOKENS.long}`} bn={kind === "short" ? `ছোট · ${MAX_TOKENS.short}` : `লম্বা · ${MAX_TOKENS.long}`} />
              </text>
              {split ? (
                <g>
                  <rect x={X0} y={r.y} width={first - X0} height={r.h} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
                  <rect x={first} y={r.y} width={end - first} height={r.h} fill={isCut ? "#a8503a" : "#4f9a58"} stroke="#46413b" strokeWidth={1.5} />
                  <line x1={first} y1={r.y - 6} x2={first} y2={r.y + r.h + 6} stroke="#1d1b18" strokeWidth={2.5} />
                  <circle cx={first} cy={r.y - 8} r={4.5} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
                </g>
              ) : (
                <rect x={X0} y={r.y} width={end - X0} height={r.h} fill="#7fa9d6" stroke="#46413b" strokeWidth={1.5} />
              )}
              {showEnd ? (
                <g>
                  <line x1={end} y1={r.y - 6} x2={end} y2={r.y + r.h + 6} stroke="#1d1b18" strokeWidth={2.5} />
                  <rect x={end - 4} y={r.y + r.h + 6} width={8} height={8} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} transform={`rotate(45 ${end} ${r.y + r.h + 10})`} />
                </g>
              ) : null}
              {isCut ? <path d={`M${end - 7} ${r.y - 2}l-8 ${r.h / 2 + 2}l8 ${r.h / 2 + 2}`} fill="none" stroke="#fffaf2" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /> : null}
            </g>
          );
        })}

        {split ? <Pill className="dts-hop" x={190} y={281} en={`TTFT ${seconds(TTFT_MS)}`} bn={`প্রথম token ${seconds(TTFT_MS)}`} /> : null}
        {showEnd ? <Pill className="dts-hop" x={xAt(totalMs("short")) + 70} y={ROW.short.y + ROW.short.h / 2} en={`total ${seconds(totalMs("short"))}`} bn={`মোট ${seconds(totalMs("short"))}`} tone="green" /> : null}
        {showLong && split ? <Pill className="dts-hop" x={190} y={343} en={`TTFT ${seconds(TTFT_MS)}`} bn={`প্রথম token ${seconds(TTFT_MS)}`} /> : null}
        {showLong ? <Pill className="dts-hop" x={cut ? 520 : 640} y={416} en={`total ${seconds(totalMs("long"))}`} bn={`মোট ${seconds(totalMs("long"))}`} tone="green" /> : null}
        {cut ? <Pill className="dts-hop" x={690} y={416} en="cut off here" bn="এখানে কাটা" /> : null}

        {showShares ? (
          <g>
            {(["requests", "tokens"] as const).map((what, i) => {
              const y = 438 + i * 26;
              const f = longFraction(mix, what);
              return (
                <g key={what}>
                  <text x={24} y={y + 12} fontSize="12" fontWeight="700" fill="#34302b">
                    <SvgT en={what === "requests" ? "requests" : "tokens"} bn={what === "requests" ? "অনুরোধ" : "token"} />
                  </text>
                  <rect x={SHARE_X} y={y} width={SHARE_W} height={16} rx={4} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
                  {f > 0 ? <rect x={SHARE_X} y={y} width={Math.round(SHARE_W * f * 100) / 100} height={16} rx={4} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} /> : null}
                  <text x={SHARE_X + SHARE_W + 10} y={y + 13} fontSize="12" fontWeight="800" fill="#1d1b18">
                    <SvgT en={`${what === "requests" ? reqPct : tokPct}% long`} bn={`${what === "requests" ? reqPct : tokPct}% লম্বা`} />
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!mix} aria-label={shortOnly} onClick={() => { setMix(false); onLive(false); }}>
          <T en="Short only" bn="শুধু ছোট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mix} aria-label={weighted} onClick={() => { setMix(true); onLive(true); }}>
          <T en="Weighted mix" bn="ওজনযুক্ত মিশ্রণ" />
        </button>
      </div>
    </div>
  );
}
