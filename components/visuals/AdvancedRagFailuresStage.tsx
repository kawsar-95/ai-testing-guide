"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_CHUNKS,
  MAX_CHUNKS,
  MIN_CHUNKS,
  MULTIHOP_FOUND,
  MULTIHOP_NEEDED,
  brokenColumn,
  chunkKinds,
  clampChunks,
  contextAt,
  modeAt,
  retrievedAt,
  usedAt,
  type ChunkKind,
  type Level,
} from "@/lib/visuals/advanced-rag-failures";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type T2 = { en: string; bn: string };
const CY = 190;
const W = 58;
const CUBES = [
  { x: 150, tone: "blue" as Tone, name: { en: "Retriever", bn: "রিট্রিভার" }, ask: { en: "retrieved?", bn: "ফেরত এসেছে?" } },
  { x: 400, tone: "yellow" as Tone, name: { en: "Prompt", bn: "প্রম্পট" }, ask: { en: "in context?", bn: "প্রম্পটে আছে?" } },
  { x: 650, tone: "violet" as Tone, name: { en: "Model", bn: "মডেল" }, ask: { en: "used?", bn: "ব্যবহার হয়েছে?" } },
];
const ICONS = ["globe", "steps", "server"] as const;

const MODE_NAME: Record<string, T2> = {
  contradiction: { en: "contradictory documents", bn: "বিরোধী নথি" },
  duplicate: { en: "near-duplicate documents", bn: "প্রায়-একই নথি" },
  multihop: { en: "multi-hop question", bn: "মাল্টি-হপ প্রশ্ন" },
  stale: { en: "stale documents", bn: "পুরোনো নথি" },
  crosslang: { en: "cross-language retrieval", bn: "ভাষা আলাদা" },
  dilution: { en: "context dilution", bn: "context পাতলা" },
};
const LEVEL_PILL: Record<Level, T2> = {
  yes: { en: "found it", bn: "পেয়েছে" },
  partly: { en: "found part", bn: "আংশিক পেয়েছে" },
  no: { en: "found nothing", bn: "কিছু পায়নি" },
};
const CONTEXT_PILL: Record<Level, T2> = {
  yes: { en: "has the answer", bn: "উত্তর আছে" },
  partly: { en: "has part of it", bn: "আংশিক আছে" },
  no: { en: "has nothing", bn: "কিছু নেই" },
};
const USED_PILL: Record<string, T2> = {
  contradiction: { en: "picks wrong one", bn: "ভুলটা বেছেছে" },
  duplicate: { en: "answer is fine", bn: "উত্তর ঠিক" },
  multihop: { en: "cannot combine", bn: "জোড়া লাগেনি" },
  stale: { en: "outdated answer", bn: "পুরোনো উত্তর" },
  crosslang: { en: "from memory", bn: "memory থেকে" },
  dilution: { en: "ignores the chunk", bn: "chunk উপেক্ষা করে" },
  diluteOk: { en: "uses the chunk", bn: "chunk ব্যবহার করে" },
};
const NOTES: readonly T2[] = [
  { en: "three questions, one per cube", bn: "তিন প্রশ্ন, প্রতি কিউবে একটা" },
  { en: "two chunks disagree", bn: "দুটো chunk একমত নয়" },
  { en: "the same page twice", bn: "একই পেজ দুইবার" },
  { en: `answer needs ${MULTIHOP_NEEDED}, got ${MULTIHOP_FOUND}`, bn: `লাগে ${MULTIHOP_NEEDED}টা, পেয়েছে ${MULTIHOP_FOUND}টা` },
  { en: "last year's policy is indexed", bn: "গত বছরের policy index-এ" },
  { en: "Bengali question, English docs", bn: "বাংলা প্রশ্ন, ইংরেজি নথি" },
];

const FILL: Record<ChunkKind, string> = { best: "#a9d08a", other: "#efe4d0", wrong: "#f2c1a6", dup: "#cdbfa8", missing: "none", stale: "#d9d2c4" };

function Badge({ x, y, state }: { x: number; y: number; state: "ok" | "bad" | "half" }) {
  const fill = state === "ok" ? "#a9d08a" : state === "bad" ? "#f2a98c" : "#f0c460";
  return (
    <g>
      <circle cx={x + 1.5} cy={y + 2.5} r={14} fill="#1d1b18" />
      <circle cx={x} cy={y} r={14} fill={fill} stroke="#1d1b18" strokeWidth={2} />
      {state === "ok" ? <Glyph name="tick" x={x} y={y} size={18} /> : null}
      {state === "bad" ? <path d={`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`} stroke="#1d1b18" strokeWidth={2.4} strokeLinecap="round" /> : null}
      {state === "half" ? <path d={`M${x - 6} ${y}H${x + 6}`} stroke="#1d1b18" strokeWidth={2.4} strokeLinecap="round" /> : null}
    </g>
  );
}

/** Three cubes (Retriever, Prompt, Model) with a verdict for each question, and the chunks in the prompt. */
export function AdvancedRagFailuresStage({ step, reduced, onLive }: StageProps) {
  const [chunks, setChunks] = useState(DEFAULT_CHUNKS);
  const n = clampChunks(chunks);
  const mode = modeAt(step);
  const retrieved = retrievedAt(step);
  const context = contextAt(step);
  const used = usedAt(step, n);
  const broken = brokenColumn(step, n);
  const kinds = chunkKinds(step, n);
  const sliderOn = step >= 6;
  const label = useBn("Three cubes: retriever, prompt and model, with a tick or cross for each question", "তিনটা কিউব: retriever, প্রম্পট ও মডেল, প্রতি প্রশ্নে টিক বা ক্রস");
  const group = useBn("Chunks in the prompt", "প্রম্পটে chunk");
  const sliderLabel = useBn("Chunks in the prompt, 1 to 12", "প্রম্পটে chunk, 1 থেকে 12");
  const hint = useBn("Available at the context dilution step", "context পাতলা হওয়ার ধাপে চলে");

  const levels: readonly (Level | null)[] = [retrieved, context, mode ? (used ? "yes" : "no") : null];
  const verdicts: readonly (T2 | null)[] = [
    retrieved ? LEVEL_PILL[retrieved] : null,
    context ? CONTEXT_PILL[context] : null,
    mode ? (mode.id === "dilution" && used ? USED_PILL.diluteOk : USED_PILL[mode.id]) ?? null : null,
  ];
  const bad = [broken === "retrieved", broken === "context", broken === "used"];
  const linkOn = [retrieved !== null && retrieved !== "no", context !== null && context !== "no"];

  const stripW = kinds.length * 46 - 6;
  const stripX = 400 - stripW / 2;
  const note: T2 | null =
    step === 6 ? (used ? { en: "the best chunk is seen", bn: "সেরা chunk নজরে পড়ে" } : { en: "best chunk buried in the middle", bn: "সেরা chunk মাঝখানে চাপা" }) : step === 7 ? { en: "best chunk first, so it is used", bn: "সেরা chunk প্রথমে, তাই ব্যবহৃত" } : NOTES[step] ?? null;
  const title: T2 = step === 0 ? { en: "a question comes in", bn: "একটা প্রশ্ন আসে" } : step === 7 ? { en: "fix: fewer chunks, best first", bn: "সমাধান: কম chunk, সেরা আগে" } : MODE_NAME[mode?.id ?? "dilution"];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 470" fontFamily="inherit">
        <IsoDefs />
        <Pill className="dts-hop" x={400} y={36} en={title.en} bn={title.bn} tone={step === 7 ? "green" : "paper"} />
        {CUBES.map((c, i) => (
          <Tile key={c.name.en} x={c.x} y={CY + W * 0.75} w={W * 1.55} active={bad[i]} />
        ))}
        {[0, 1].map((i) => {
          const a: readonly [number, number] = [CUBES[i].x + 68, CY + 8];
          const b: readonly [number, number] = [CUBES[i + 1].x - 68, CY + 8];
          const on = linkOn[i];
          return (
            <g key={i}>
              <Link id={`rag-link-${i}`} from={a} to={b} state={on ? "request" : "idle"} />
              {on && !reduced ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
            </g>
          );
        })}
        {CUBES.map((c, i) => (
          <g key={c.name.en}>
            <Pill className="dts-hop" x={c.x} y={92} en={c.ask.en} bn={c.ask.bn} />
            <IsoCube x={c.x} y={CY} w={W} tone={c.tone} icon={ICONS[i]} active={bad[i]} dim={step > 0 && levels[i] === "no" && i < 2} lines={[<SvgT key="n" en={c.name.en} bn={c.name.bn} />]} />
            {levels[i] ? <Badge x={c.x + 50} y={CY - 52} state={i === 2 ? (used ? "ok" : "bad") : levels[i] === "yes" ? "ok" : levels[i] === "partly" ? "half" : "bad"} /> : null}
            {verdicts[i] ? <Pill className="dts-hop" x={c.x} y={CY + 100} en={verdicts[i]!.en} bn={verdicts[i]!.bn} tone={bad[i] ? "paper" : levels[i] ? "green" : "paper"} /> : null}
          </g>
        ))}

        {kinds.map((k, i) => {
          const x = stripX + i * 46;
          const best = k === "best";
          return (
            <g key={i}>
              <rect x={x} y={342} width={40} height={36} rx={6} fill={FILL[k]} stroke={best ? "#4f9a58" : "#46413b"} strokeWidth={best ? 3 : 1.8} strokeDasharray={k === "missing" ? "4 4" : undefined} opacity={k === "missing" ? 0.7 : 1} />
              {k === "dup" ? <path d={`M${x + 8} ${352}H${x + 32}M${x + 8} ${362}H${x + 32}`} stroke="#46413b" strokeWidth={1.4} opacity={0.6} /> : null}
              {k !== "missing" && k !== "dup" ? <Glyph name={best ? "tick" : k === "wrong" || k === "stale" ? "change" : "steps"} x={x + 20} y={360} size={18} colour={best ? "#2f6a3a" : "#6a6258"} /> : null}
            </g>
          );
        })}
        {kinds.length > 0 ? <Pill className="dts-hop" x={400} y={322} en={`chunks · ${kinds.filter((k) => k !== "missing").length}`} bn={`chunk · ${kinds.filter((k) => k !== "missing").length}`} /> : null}
        {note ? <Pill className="dts-hop" x={400} y={428} en={note.en} bn={note.bn} tone={step === 7 || (step === 6 && used) ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }} title={sliderOn ? undefined : hint}>
          <span>
            <T en="Chunks in prompt" bn="প্রম্পটে chunk" /> · {n}
          </span>
          <input
            type="range"
            min={MIN_CHUNKS}
            max={MAX_CHUNKS}
            step={1}
            value={n}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampChunks(Number(e.target.value));
              setChunks(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}

