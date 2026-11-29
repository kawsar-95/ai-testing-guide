"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DOCS_DEFAULT,
  DOCS_MAX,
  DOCS_MIN,
  DOCS_STEP,
  LAST_STEP,
  WINDOW_TOKENS,
  accuracy,
  freeTokens,
  kLabel,
  partsFor,
  usedPct,
  usedTokens,
  type PartId,
} from "@/lib/visuals/ai-skills-context-engineering";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const BAR = { x: 270, bottom: 420, h: 340, w: 90, dx: 34, dy: -17 };
const LAPTOP = { x: 105, y: 290 };
const MODEL = { x: 690, y: 370, w: 52 };

const FILL: Record<PartId, string> = {
  system: "#c7b5e6",
  tools: "#9dbde4",
  claude: "#f0c460",
  import: "#e8a96b",
  messages: "#a9d08a",
  docs: "#e9b7b0",
};
const NAME: Record<PartId | "free", { en: string; bn: string }> = {
  system: { en: "System prompt", bn: "সিস্টেম prompt" },
  tools: { en: "Tool definitions", bn: "টুলের সংজ্ঞা" },
  claude: { en: "CLAUDE.md", bn: "CLAUDE.md ফাইল" },
  import: { en: "@import file", bn: "@import ফাইল" },
  messages: { en: "Messages", bn: "মেসেজ" },
  docs: { en: "Documents", bn: "ডকুমেন্ট" },
  free: { en: "Free (answer)", bn: "ফাঁকা (উত্তর)" },
};

/** The status of the model for an example accuracy. */
function status(step: number, acc: number): { en: string; bn: string; tone: Tone } {
  if (step === 0) return { en: "guesses", bn: "অনুমান", tone: "violet" };
  if (acc >= 85) return { en: "sharp", bn: "নির্ভুল", tone: "green" };
  if (acc >= 70) return { en: "fair", bn: "মোটামুটি", tone: "yellow" };
  return { en: "context rot", bn: "context rot", tone: "violet" };
}

/** The context window as a tall bar that fills with parts, and a model whose accuracy follows. */
export function AiSkillsContextEngineeringStage({ step, reduced, onLive }: StageProps) {
  const [docs, setDocs] = useState<number>(DOCS_DEFAULT);
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const parts = partsFor(s, docs);
  const used = usedTokens(s, docs);
  const free = freeTokens(s, docs);
  const pct = usedPct(s, docs);
  const acc = accuracy(s, docs);
  const state = status(s, acc);
  const rot = s >= 1 && acc < 70;

  const label = useBn(`Context window, ${pct}% used, example accuracy ${acc}%`, `context window, ${pct}% ব্যবহৃত, উদাহরণ নির্ভুলতা ${acc}%`);
  const group = useBn("Documents", "ডকুমেন্ট");
  const sliderLabel = useBn("Amount of documents, percent of the window", "ডকুমেন্টের পরিমাণ, window-এর শতাংশ");

  const tokenH = (t: number) => (t / WINDOW_TOKENS) * BAR.h;
  const top = BAR.bottom - BAR.h;
  const a1: readonly [number, number] = [LAPTOP.x + 92, LAPTOP.y + 4];
  const b1: readonly [number, number] = [BAR.x - 12, LAPTOP.y + 4];
  const a2: readonly [number, number] = [BAR.x + BAR.w + BAR.dx + 12, MODEL.y];
  const b2: readonly [number, number] = [MODEL.x - MODEL.w - 12, MODEL.y];
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  // Legend rows, top to bottom, like the stack: free space, then the parts from the top down.
  const legend: { id: PartId | "free"; tokens: number }[] = [{ id: "free", tokens: free }, ...[...parts].reverse().map((p) => ({ id: p.id, tokens: p.tokens }))];

  let cum = 0;
  const segs = parts.map((p) => {
    const y1 = BAR.bottom - cum - tokenH(p.tokens);
    const h = tokenH(p.tokens);
    cum += tokenH(p.tokens);
    return { id: p.id, y: y1, h };
  });
  const topY = BAR.bottom - cum;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={105} y={LAPTOP.y + 28} w={104} active={s >= 1} />
        <Tile x={BAR.x + 55} y={BAR.bottom + 12} w={100} active />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={s >= 4} />

        <Link id="ctx-link-in" from={a1} to={b1} state={s >= 1 ? "request" : "idle"} bend={0} />
        <Link id="ctx-link-out" from={a2} to={b2} state={s >= 1 ? (rot ? "request" : "response") : "idle"} bend={0} />
        {!reduced && s >= 1 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && s >= 1 ? <Traveller path={path2} colour={rot ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en="model reads it all" bn="মডেল সবটা পড়ে" tone={rot ? "paper" : "green"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={s >= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 88} en="you" bn="আপনি" tone="green" />

        {/* The window: the whole frame is the window size, the colours are the parts. */}
        <g>
          <polygon points={`${BAR.x + BAR.w},${top} ${BAR.x + BAR.w + BAR.dx},${top + BAR.dy} ${BAR.x + BAR.w + BAR.dx},${BAR.bottom + BAR.dy} ${BAR.x + BAR.w},${BAR.bottom}`} fill="#efe4d3" stroke={rot ? "#d0683a" : "#8c8274"} strokeWidth={rot ? 2.5 : 1.5} strokeDasharray="5 5" strokeLinejoin="round" />
          <rect x={BAR.x} y={top} width={BAR.w} height={BAR.h} fill="#fffaf2" fillOpacity={0.7} stroke={rot ? "#d0683a" : "#8c8274"} strokeWidth={rot ? 2.5 : 1.5} strokeDasharray="5 5" />
          <polygon points={`${BAR.x},${top} ${BAR.x + BAR.dx},${top + BAR.dy} ${BAR.x + BAR.w + BAR.dx},${top + BAR.dy} ${BAR.x + BAR.w},${top}`} fill="#f7f0e4" stroke={rot ? "#d0683a" : "#8c8274"} strokeWidth={rot ? 2.5 : 1.5} strokeDasharray="5 5" strokeLinejoin="round" />
          {segs.map((g) => (
            <g key={g.id}>
              <rect x={BAR.x} y={g.y} width={BAR.w} height={g.h} fill={FILL[g.id]} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "y 300ms ease, height 300ms ease" }} />
              <polygon points={`${BAR.x + BAR.w},${g.y + g.h} ${BAR.x + BAR.w + BAR.dx},${g.y + g.h + BAR.dy} ${BAR.x + BAR.w + BAR.dx},${g.y + BAR.dy} ${BAR.x + BAR.w},${g.y}`} fill={FILL[g.id]} stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" />
              <polygon points={`${BAR.x + BAR.w},${g.y + g.h} ${BAR.x + BAR.w + BAR.dx},${g.y + g.h + BAR.dy} ${BAR.x + BAR.w + BAR.dx},${g.y + BAR.dy} ${BAR.x + BAR.w},${g.y}`} fill="#503c23" opacity={0.16} />
            </g>
          ))}
          {segs.length > 0 ? (
            <polygon points={`${BAR.x},${topY} ${BAR.x + BAR.dx},${topY + BAR.dy} ${BAR.x + BAR.w + BAR.dx},${topY + BAR.dy} ${BAR.x + BAR.w},${topY}`} fill="#ffffff" fillOpacity={0.5} stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" />
          ) : null}
        </g>
        <Pill x={BAR.x + 55} y={38} en="window · 200k tokens (example)" bn="window · 200k টোকেন (উদাহরণ)" />
        <Pill className="dts-hop" x={BAR.x + 55} y={482} en={`used ${kLabel(used)} · ${pct}%`} bn={`ব্যবহৃত ${kLabel(used)} · ${pct}%`} tone={rot ? "paper" : "green"} />

        {/* Legend: one row for each part now in the window. */}
        {legend.map((row, i) => {
          const y = 98 + i * 24;
          const isFree = row.id === "free";
          return (
            <g key={row.id}>
              <rect x={444} y={y - 7} width={14} height={14} rx={3} fill={isFree ? "none" : FILL[row.id as PartId]} stroke={isFree ? "#8c8274" : "#46413b"} strokeWidth={1.5} strokeDasharray={isFree ? "3 3" : undefined} />
              <text x={466} y={y + 4} fontSize="12" fontWeight={700} fill="#1d1b18">
                <SvgT en={`${NAME[row.id].en} · ${kLabel(row.tokens)}`} bn={`${NAME[row.id].bn} · ${kLabel(row.tokens)}`} />
              </text>
            </g>
          );
        })}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone={state.tone} icon="level" dim={rot} active={s >= 1} lines={[<SvgT key="a" en="Model" bn="মডেল" />, <SvgT key="b" en={state.en} bn={state.bn} />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={`accuracy ${acc}% (example)`} bn={`নির্ভুলতা ${acc}% (উদাহরণ)`} tone={rot ? "paper" : "green"} />
        {rot ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 26} en="too much text" bn="অতিরিক্ত লেখা" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Documents" bn="ডকুমেন্ট" /> · {docs}%
          </span>
          <input
            type="range"
            min={DOCS_MIN}
            max={DOCS_MAX}
            step={DOCS_STEP}
            value={docs}
            disabled={s < 4}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              setDocs(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
