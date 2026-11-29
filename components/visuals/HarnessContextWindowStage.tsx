"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COMPACT_STEP, EXAMPLE_RULE, THRESHOLD_PCT, WINDOW_TOKENS, compacted, fmtTokens, nearLimit, partsAt, ruleKept, totalAt, usedPct } from "@/lib/visuals/harness-context-window";
import { IsoCube, IsoDefs, Pill, SvgT, Tile, Traveller, linkPath, Link } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The window bar: a slanted slab from x0 to x1. */
const BAR = { x0: 60, x1: 740, top: 100, h: 40, slope: -0.05 };
const yAt = (x: number) => r2(BAR.top + BAR.slope * (x - BAR.x0));
const xAt = (share: number) => r2(BAR.x0 + (BAR.x1 - BAR.x0) * share);

const COLOURS = { system: "#c7b5e6", claudeMd: "#f0c460", summary: "#a9d08a", chat: "#9dbde4", tools: "#e8a07a", free: "#f4ece0" } as const;
type PartKey = "system" | "claudeMd" | "summary" | "chat" | "tools";
const ORDER: readonly PartKey[] = ["system", "claudeMd", "summary", "chat", "tools"];
const NAMES: Record<PartKey, { en: string; bn: string }> = {
  system: { en: "System", bn: "সিস্টেম" },
  claudeMd: { en: "CLAUDE.md", bn: "CLAUDE.md" },
  summary: { en: "Summary", bn: "সারসংক্ষেপ" },
  chat: { en: "Chat", bn: "চ্যাট" },
  tools: { en: "Tool results", bn: "টুল ফলাফল" },
};

const CLAUDE_CUBE = { x: 400, y: 312, w: 52 };
const CHAT_CUBE = { x: 150, y: 385, w: 52 };
const MODEL_CUBE = { x: 650, y: 385, w: 52 };

function segment(xa: number, xb: number, fill: string, key: string) {
  const pts = `${xa},${yAt(xa)} ${xb},${yAt(xb)} ${xb},${r2(yAt(xb) + BAR.h)} ${xa},${r2(yAt(xa) + BAR.h)}`;
  return <polygon key={key} points={pts} fill={fill} stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" />;
}

/** Width of a Pill, the same formula as in iso.tsx, to lay the legend out in a row. */
const pillWidth = (en: string, bn: string) => Math.max(en.length, bn.length) * 7.4 + 24;

/** Curve point at the middle of a link, for a label. */
function midOf(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [r2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), r2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
}

/** The window of the model: segments fill, compaction swaps old messages for a summary. A switch moves the rule. */
export function HarnessContextWindowStage({ step, reduced, onLive }: StageProps) {
  const [inClaudeMd, setInClaudeMd] = useState(false);
  const label = useBn("The context window as a bar of segments, with the chat, CLAUDE.md and the model", "চ্যাট, CLAUDE.md আর মডেলসহ সেগমেন্টে ভাগ করা কনটেক্সট উইন্ডো");
  const group = useBn("Where the rule is", "নিয়মটা কোথায় আছে");
  const chatOnlyLabel = useBn("Rule in the chat only", "নিয়ম শুধু চ্যাটে");
  const mdLabel = useBn("Rule in CLAUDE.md", "নিয়ম CLAUDE.md-তে");

  const parts = partsAt(step);
  const total = totalAt(step);
  const done = compacted(step);
  const kept = ruleKept(step, inClaudeMd);
  const near = nearLimit(step);

  // Bar segments, left to right.
  let cursor = 0;
  const bars = ORDER.map((key) => {
    const share = parts[key] / WINDOW_TOKENS;
    const from = cursor;
    cursor += share;
    return share > 0 ? segment(xAt(from), xAt(cursor), COLOURS[key], key) : null;
  });

  // Legend row under the bar.
  const items = ORDER.map((key) => ({ key, en: `${NAMES[key].en} ${fmtTokens(parts[key])}`, bn: `${NAMES[key].bn} ${fmtTokens(parts[key])}` })).filter((it) => parts[it.key] > 0);
  let lx = BAR.x0;
  const legend = items.map((it) => {
    const w = pillWidth(it.en, it.bn);
    const cx = r2(lx + w / 2);
    lx += w + 16;
    return { ...it, cx };
  });

  // Links to the model.
  const claudeFrom: readonly [number, number] = [r2(CLAUDE_CUBE.x + 46), r2(CLAUDE_CUBE.y + 30)];
  const claudeTo: readonly [number, number] = [r2(MODEL_CUBE.x - 52), r2(MODEL_CUBE.y - 38)];
  const chatFrom: readonly [number, number] = [r2(CHAT_CUBE.x + 62), CHAT_CUBE.y];
  const chatTo: readonly [number, number] = [r2(MODEL_CUBE.x - 62), MODEL_CUBE.y];
  const claudeMid = midOf(claudeFrom, claudeTo, 0.18);
  const chatMid = midOf(chatFrom, chatTo, 0.12);
  const chatTokens = parts.chat + parts.tools + parts.summary;

  // What the chat cube says.
  let chatNote: { en: string; bn: string } | null = null;
  if (!inClaudeMd) chatNote = step >= COMPACT_STEP + 1 ? { en: "rule lost", bn: "নিয়ম হারিয়েছে" } : done ? { en: "rule not in summary", bn: "সারে নিয়ম নেই" } : { en: `rule: ${EXAMPLE_RULE}`, bn: `নিয়ম: ${EXAMPLE_RULE}` };
  const mdNote = inClaudeMd ? { en: `rule: ${EXAMPLE_RULE}`, bn: `নিয়ম: ${EXAMPLE_RULE}` } : { en: "no rule here", bn: "এখানে নিয়ম নেই" };
  const thrLabel = near ? { en: `near the limit · ${THRESHOLD_PCT}%`, bn: `সীমার কাছে · ${THRESHOLD_PCT}%` } : { en: `compacts at ${THRESHOLD_PCT}%`, bn: `কম্প্যাক্ট: ${THRESHOLD_PCT}%` };
  const thrX = xAt(THRESHOLD_PCT / 100);

  const showDots = !reduced;
  const chatSummaryCube = done ? { en: "Summary", bn: "সারসংক্ষেপ" } : { en: "Chat", bn: "চ্যাট" };
  const chatCubeSecond = done ? { en: "of old chat", bn: "পুরোনো চ্যাটের" } : { en: "+ tools", bn: "+ টুল" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {/* slab under the bar */}
        <polygon
          points={`${BAR.x0 - 26},${r2(yAt(BAR.x0) + BAR.h + 8)} ${BAR.x1 + 26},${r2(yAt(BAR.x1) + BAR.h + 8)} ${BAR.x1 + 6},${r2(yAt(BAR.x1) + BAR.h + 26)} ${BAR.x0 - 46},${r2(yAt(BAR.x0) + BAR.h + 26)}`}
          fill="#dfeccb"
          fillOpacity={0.6}
          stroke="#b2d491"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <polygon points={`${BAR.x0},${r2(yAt(BAR.x0) + BAR.h)} ${BAR.x1},${r2(yAt(BAR.x1) + BAR.h)} ${BAR.x1},${r2(yAt(BAR.x1) + BAR.h + 8)} ${BAR.x0},${r2(yAt(BAR.x0) + BAR.h + 8)}`} fill="#d8cbb9" stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" />
        {segment(BAR.x0, BAR.x1, COLOURS.free, "free")}
        {bars}
        <line x1={thrX} y1={r2(yAt(thrX) - 8)} x2={thrX} y2={r2(yAt(thrX) + BAR.h + 8)} stroke="#d0683a" strokeWidth={near ? 3.5 : 2.5} strokeDasharray="5 4" />

        <Pill x={190} y={20} en="context window · 1M tokens" bn="কনটেক্সট উইন্ডো · 1M টোকেন" />
        <Pill className="dts-hop" x={150} y={56} en={`used ${usedPct(step)}%`} bn={`ব্যবহৃত ${usedPct(step)}%`} tone={near ? "paper" : "green"} />
        <Pill className="dts-hop" x={660} y={42} en={thrLabel.en} bn={thrLabel.bn} />
        {step >= 7 ? <Pill className="dts-hop" x={480} y={20} en="/context" bn="/context কমান্ড" tone="green" /> : null}

        {legend.map((it) => (
          <g key={it.key}>
            <rect x={r2(it.cx - 7)} y={176} width={14} height={9} rx={2} fill={COLOURS[it.key]} stroke="#46413b" strokeWidth={1.2} />
            <Pill className="dts-hop" x={it.cx} y={202} en={it.en} bn={it.bn} />
          </g>
        ))}

        {/* tiles, then links, then objects */}
        <Tile x={CHAT_CUBE.x} y={CHAT_CUBE.y + CHAT_CUBE.w * 0.75} w={CHAT_CUBE.w * 1.55} active={step >= 1 && step <= COMPACT_STEP} />
        <Tile x={CLAUDE_CUBE.x} y={CLAUDE_CUBE.y + CLAUDE_CUBE.w * 0.75} w={CLAUDE_CUBE.w * 1.55} active={step >= 6} />
        <Tile x={MODEL_CUBE.x} y={MODEL_CUBE.y + MODEL_CUBE.w * 0.75} w={MODEL_CUBE.w * 1.55} active={step === 0} />

        <Link id="hcw-link-chat" from={chatFrom} to={chatTo} state="request" bend={0.12} />
        <Link id="hcw-link-md" from={claudeFrom} to={claudeTo} state="request" />
        {showDots ? <Traveller path={linkPath(chatFrom, chatTo, 0.12)} /> : null}
        {showDots ? <Traveller path={linkPath(claudeFrom, claudeTo)} /> : null}
        <Pill className="dts-hop" x={chatMid[0]} y={chatMid[1]} en={fmtTokens(chatTokens)} bn={fmtTokens(chatTokens)} />
        <Pill className="dts-hop" x={claudeMid[0]} y={claudeMid[1]} en={fmtTokens(parts.claudeMd)} bn={fmtTokens(parts.claudeMd)} />

        <IsoCube x={CHAT_CUBE.x} y={CHAT_CUBE.y} w={CHAT_CUBE.w} tone={done ? "green" : "blue"} icon="user" active={step >= 1 && step <= COMPACT_STEP} lines={[<SvgT key="a" en={chatSummaryCube.en} bn={chatSummaryCube.bn} />, <SvgT key="b" en={chatCubeSecond.en} bn={chatCubeSecond.bn} />]} />
        {chatNote ? <Pill className="dts-hop" x={CHAT_CUBE.x} y={r2(CHAT_CUBE.y + CHAT_CUBE.w * 1.155 + 22)} en={chatNote.en} bn={chatNote.bn} /> : null}

        <IsoCube x={CLAUDE_CUBE.x} y={CLAUDE_CUBE.y} w={CLAUDE_CUBE.w} tone="yellow" icon="steps" active={step >= 6 && inClaudeMd} lines={[<SvgT key="a" en="CLAUDE.md" bn="CLAUDE.md ফাইল" />]} />
        <Pill className="dts-hop" x={CLAUDE_CUBE.x} y={r2(CLAUDE_CUBE.y - CLAUDE_CUBE.w * 1.155 - 18)} en={mdNote.en} bn={mdNote.bn} tone={inClaudeMd ? "green" : "paper"} />

        <IsoCube x={MODEL_CUBE.x} y={MODEL_CUBE.y} w={MODEL_CUBE.w} tone="violet" icon="globe" active={step === 0 || step === COMPACT_STEP + 1} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL_CUBE.x} y={r2(MODEL_CUBE.y + MODEL_CUBE.w * 1.155 + 22)} en={step >= COMPACT_STEP + 1 ? (kept ? "follows the rule" : "ignores the rule") : `sees ${fmtTokens(total)} tokens`} bn={step >= COMPACT_STEP + 1 ? (kept ? "নিয়ম মানে" : "নিয়ম মানে না") : `দেখে ${fmtTokens(total)} টোকেন`} tone={step >= COMPACT_STEP + 1 && kept ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!inClaudeMd} aria-label={chatOnlyLabel} onClick={() => { setInClaudeMd(false); onLive(false); }}>
          <T en="Rule in the chat only" bn="নিয়ম শুধু চ্যাটে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={inClaudeMd} aria-label={mdLabel} onClick={() => { setInClaudeMd(true); onLive(true); }}>
          <T en="Rule in CLAUDE.md" bn="নিয়ম CLAUDE.md-তে" />
        </button>
      </div>
    </div>
  );
}
