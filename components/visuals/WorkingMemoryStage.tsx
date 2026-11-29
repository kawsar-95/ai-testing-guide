"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { fits, freeTokens, k, MAX_TOKENS, parts, ruleInWindow, ruleOffset, tokensAfterRule, usedTokens, WINDOW } from "@/lib/visuals/working-memory";
import { IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BAR = { x: 262, y: 188, w: 480, h: 50, dx: 16, dy: 10 };
const PX = BAR.w / WINDOW;
const LAPTOP = { x: 120, y: 400 };
const COLOURS = { system: "#9dbde4", tools: "#f0c460", messages: "#c7b5e6", results: "#a9d08a" } as const;
type PartKey = keyof typeof COLOURS;
const KEYS: readonly PartKey[] = ["system", "tools", "messages", "results"];
const LEGEND: readonly { key: PartKey | "reserve"; en: string; bn: string }[] = [
  { key: "system", en: "System", bn: "সিস্টেম" },
  { key: "tools", en: "Tools", bn: "টুল" },
  { key: "messages", en: "Messages", bn: "বার্তা" },
  { key: "results", en: "Results", bn: "ফলাফল" },
  { key: "reserve", en: "max_tokens", bn: "max_tokens" },
];

function pillWidth(en: string, bn: string): number {
  return Math.max(en.length, bn.length) * 7.4 + 24;
}

/** The context window as one bar, split by what fills it, with a switch for few or many tools. */
export function WorkingMemoryStage({ step, reduced, onLive }: StageProps) {
  const [many, setMany] = useState(false);
  const p = parts(step, many);
  const used = usedTokens(step, many);
  const free = freeTokens(step, many);
  const fit = fits(step, many);
  const ruleIn = ruleInWindow(step);
  const after = tokensAfterRule(step, many);
  const anim = reduced ? undefined : { transition: "width 400ms ease, x 400ms ease" };

  const label = useBn("The context window as a bar: system prompt, tools, messages and tool results", "context window একটা বার হিসেবে: system prompt, টুল, বার্তা আর tool result");
  const group = useBn("Tool definitions", "টুলের definition");
  const fewLabel = useBn("Few tools", "অল্প টুল");
  const manyLabel = useBn("Many tools", "অনেক টুল");

  const usedEnd = BAR.x + used * PX;
  const reserveW = MAX_TOKENS * PX;
  const reserveX = BAR.x + BAR.w - reserveW;
  const overlap = used > WINDOW - MAX_TOKENS;
  let cursor = BAR.x;
  const segs = KEYS.map((key) => {
    const width = Math.min(p[key] * PX, BAR.x + BAR.w - cursor);
    const seg = { key, x: cursor, width: Math.max(0, width) };
    cursor += p[key] * PX;
    return seg;
  });

  const ruleX = BAR.x + ruleOffset(many) * PX;
  const ruleEn = ruleIn ? "Do not change test data" : "rule: not in context";
  const ruleBn = ruleIn ? "test data বদলাবেন না" : "নিয়ম context-এ নেই";
  const rulePillW = pillWidth(ruleEn, ruleBn);
  const ruleCx = ruleX - 14 + rulePillW / 2;

  const usedCx = Math.max(380, (BAR.x + usedEnd) / 2);
  const freeCx = Math.min(700, (usedEnd + BAR.x + BAR.w) / 2);
  const showFree = free > 0;

  const requesting = step !== 1 && step !== 6;
  const start: readonly [number, number] = [172, 354];
  const end: readonly [number, number] = [BAR.x + 12, BAR.y + BAR.h + 14];
  const linkState = step === 1 ? "response" : "request";
  const route = linkPath(start, end);
  const mid: readonly [number, number] = [(start[0] + end[0]) / 2 + (end[1] - start[1]) * -0.09, (start[1] + end[1]) / 2 + (end[0] - start[0]) * 0.09];
  const showDot = !reduced && step !== 6;
  const afterEn = after === null ? "" : `${k(after)} after the rule`;
  const afterBn = after === null ? "" : `নিয়মের পরে ${k(after)}`;
  const statusEn = fit ? "fits: used + max_tokens ≤ window" : "stop_reason: model_context_window_exceeded";
  const statusBn = fit ? "ঢোকে: used + max_tokens ≤ window" : "থামল: model_context_window_exceeded";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <pattern id="wm-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#fffaf2" />
            <rect width="2.5" height="6" fill="#d0683a" opacity="0.55" />
          </pattern>
        </defs>

        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 1} />
        <polygon points={`${BAR.x - 22},${BAR.y + BAR.h + 32} ${BAR.x + BAR.w + 4},${BAR.y + BAR.h + 32} ${BAR.x + BAR.w + BAR.dx + 40},${BAR.y + BAR.h - 4} ${BAR.x + 28},${BAR.y + BAR.h - 4}`} fill="#dfeccb" fillOpacity="0.5" stroke="#b2d491" strokeWidth="1.5" strokeLinejoin="round" />

        {/* the window: a bar with a top face and an end face */}
        <polygon points={`${BAR.x},${BAR.y} ${BAR.x + BAR.dx},${BAR.y - BAR.dy} ${BAR.x + BAR.w + BAR.dx},${BAR.y - BAR.dy} ${BAR.x + BAR.w},${BAR.y}`} fill="#fffaf2" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points={`${BAR.x + BAR.w},${BAR.y} ${BAR.x + BAR.w + BAR.dx},${BAR.y - BAR.dy} ${BAR.x + BAR.w + BAR.dx},${BAR.y + BAR.h - BAR.dy} ${BAR.x + BAR.w},${BAR.y + BAR.h}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="#fffaf2" />
        {showFree ? <rect x={Math.min(usedEnd, BAR.x + BAR.w)} y={BAR.y + 3} width={Math.max(0, BAR.x + BAR.w - usedEnd)} height={BAR.h - 6} fill="none" stroke="#c6bbac" strokeWidth="2" strokeDasharray="5 5" style={anim} /> : null}
        {segs.map((s) => (
          <rect key={s.key} x={s.x} y={BAR.y} width={s.width} height={BAR.h} fill={COLOURS[s.key]} stroke={s.width > 0 ? "#46413b" : "none"} strokeWidth="1.2" style={anim} />
        ))}
        <rect x={reserveX} y={BAR.y} width={reserveW} height={BAR.h} fill="url(#wm-hatch)" stroke={overlap ? "#d0683a" : "#46413b"} strokeWidth={overlap ? 3 : 1.2} />
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} fill="none" stroke="#46413b" strokeWidth="2.4" strokeLinejoin="round" />

        {/* the early rule: a flag on the bar, and how far it is from the end */}
        {ruleIn ? <line x1={ruleX} y1={BAR.y - 32} x2={ruleX} y2={BAR.y} stroke="#1d1b18" strokeWidth="2.5" /> : null}
        <Pill className="dts-hop" x={ruleCx} y={BAR.y - 38} en={ruleEn} bn={ruleBn} tone={ruleIn && step < 3 ? "green" : "paper"} />
        {ruleIn && step >= 3 ? (
          <g>
            <path d={`M${ruleX} ${BAR.y - 72}H${usedEnd}M${ruleX} ${BAR.y - 78}V${BAR.y - 66}M${usedEnd} ${BAR.y - 78}V${BAR.y - 66}`} fill="none" stroke="#d0683a" strokeWidth="2.5" strokeLinecap="round" />
            <Pill className="dts-hop" x={Math.max(ruleX + pillWidth(afterEn, afterBn) / 2, (ruleX + usedEnd) / 2)} y={BAR.y - 72} en={afterEn} bn={afterBn} />
          </g>
        ) : null}

        <Pill className="dts-hop" x={usedCx} y={BAR.y + BAR.h + 54} en={`used ${k(used)}`} bn={`ব্যবহৃত ${k(used)}`} />
        {showFree ? <Pill className="dts-hop" x={freeCx} y={BAR.y + BAR.h + 54} en={`free ${k(free)}`} bn={`খালি ${k(free)}`} tone="green" /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={560} y={BAR.y + BAR.h + 112} en={statusEn} bn={statusBn} tone={fit ? "green" : "paper"} /> : null}

        {/* the tester's laptop, and the request that goes to the window */}
        <Link id="wm-link" from={start} to={end} state={step === 6 ? "skipped" : linkState} />
        {showDot ? <Traveller path={route} reverse={!requesting} colour={requesting ? "#d0683a" : "#4f9a58"} /> : null}
        {step !== 6 ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={step === 1 ? "results" : "request"} bn={step === 1 ? "ফলাফল" : "অনুরোধ"} /> : null}
        {step === 1 ? <Pill className="dts-hop" x={108} y={296} en="file + log" bn="ফাইল + লগ" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={108} y={296} en="check the diff" bn="diff দেখুন" tone="green" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={108} y={296} en="new session" bn="নতুন session" tone="green" /> : null}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 1 || step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester · laptop" bn="টেস্টার · ল্যাপটপ" tone="green" />

        {/* legend */}
        {LEGEND.map((item, i) => (
          <g key={item.key}>
            <rect x={262 + i * 102} y={436} width="14" height="14" rx="3" fill={item.key === "reserve" ? "url(#wm-hatch)" : COLOURS[item.key]} stroke="#46413b" strokeWidth="1.4" />
            <text x={262 + i * 102 + 20} y={448} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={item.en} bn={item.bn} />
            </text>
          </g>
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!many} aria-label={fewLabel} onClick={() => { setMany(false); onLive(false); }}>
          <T en="Few tools" bn="অল্প টুল" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={many} aria-label={manyLabel} onClick={() => { setMany(true); onLive(true); }}>
          <T en="Many tools" bn="অনেক টুল" />
        </button>
      </div>
    </div>
  );
}
