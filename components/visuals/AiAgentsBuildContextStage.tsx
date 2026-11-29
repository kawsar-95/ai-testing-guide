"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LIMIT, SIZE_DEFAULT, SIZE_MAX, SIZE_MIN, SIZE_STEP, THRESHOLD, clampSize, fmtK, percent, sceneFor, type Kind, type RuleWhere } from "@/lib/visuals/ai-agents-build-context";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The window slab: a front face (the bar), a top face and a right face. */
const FACE = { x0: 340, x1: 540, top: 56, bottom: 386, depth: 28 };
const SCALE = (FACE.bottom - FACE.top) / LIMIT;
const yOf = (tokens: number) => r2(FACE.bottom - tokens * SCALE);
const HARNESS = { x: 120, y: 250, w: 58 };

const COLOUR: Record<Kind, string> = {
  system: "#9dbde4",
  claude: "#c7b5e6",
  tools: "#f0c460",
  prompt: "#a9d08a",
  big: "#e59a73",
  turns: "#cfe3b2",
  summary: "#b9dfc4",
};

type Row = { key: string; en: string; bn: string; colour: string; kinds: readonly Kind[] };
const ROWS: readonly Row[] = [
  { key: "system", en: "System prompt", bn: "সিস্টেম প্রম্পট", colour: COLOUR.system, kinds: ["system"] },
  { key: "claude", en: "CLAUDE.md", bn: "CLAUDE.md", colour: COLOUR.claude, kinds: ["claude"] },
  { key: "tools", en: "Tools", bn: "টুল", colour: COLOUR.tools, kinds: ["tools"] },
  { key: "big", en: "Big tool output", bn: "বড় টুল আউটপুট", colour: COLOUR.big, kinds: ["big"] },
  { key: "history", en: "History", bn: "হিস্ট্রি", colour: COLOUR.prompt, kinds: ["prompt", "turns", "summary"] },
];

const RULE_NOTE: Record<RuleWhere, { en: string; bn: string; green: boolean }> = {
  prompt: { en: "★ in the first prompt", bn: "★ প্রথম প্রম্পটে", green: false },
  risk: { en: "summary replaces it", bn: "সারাংশ এর জায়গা নেয়", green: false },
  lost: { en: "✗ not in the summary", bn: "✗ সারাংশে নেই", green: false },
  claude: { en: "★ in CLAUDE.md", bn: "★ CLAUDE.md-তে", green: true },
};

/** The note above the harness: what was added at this step. */
function addedNote(step: number, added: number): { en: string; bn: string } | null {
  const k = fmtK(added);
  if (step === 0) return { en: `+${k} prompt`, bn: `+${k} প্রম্পট` };
  if (step === 1) return { en: `+${k} CI log`, bn: `+${k} CI log` };
  if (step === 2) return { en: `+${k} source file`, bn: `+${k} সোর্স ফাইল` };
  if (step === 3) return { en: `+${k} / turn`, bn: `+${k} / টার্ন` };
  if (step === 4) return { en: "summarizing", bn: "সারাংশ হচ্ছে" };
  if (step === 6) return { en: "rule → CLAUDE.md", bn: "নিয়ম → CLAUDE.md" };
  if (step === 7) return { en: `+${k} file again`, bn: `+${k} ফাইল আবার` };
  return null;
}

/** The window of the agent: a slab that fills with bars, a harness that builds each request, the rule. */
export function AiAgentsBuildContextStage({ step, reduced, onLive }: StageProps) {
  const [size, setSize] = useState(SIZE_DEFAULT);
  const scene = sceneFor(step, size);
  const rule = RULE_NOTE[scene.ruleWhere];
  const note = addedNote(step, scene.added);
  const compacted = step >= 4 && step <= 6;
  const nearLimit = scene.used > THRESHOLD;
  const lastIndex = scene.segments.length - 1;

  const label = useBn(
    `Context window, ${fmtK(scene.used)} of ${fmtK(LIMIT)} tokens used, turn ${scene.turn}`,
    `context window, ${fmtK(LIMIT)}-এর মধ্যে ${fmtK(scene.used)} token ব্যবহৃত, টার্ন ${scene.turn}`,
  );
  const group = useBn("Size of one big tool output", "একটা বড় টুল আউটপুটের আকার");
  const sliderLabel = useBn("Size of one big tool output, in tokens (example)", "একটা বড় টুল আউটপুটের আকার, token-এ (উদাহরণ)");
  const sizeText = fmtK(size);

  const a = [HARNESS.x + HARNESS.w + 10, HARNESS.y] as const;
  const b = [FACE.x0 - 4, HARNESS.y] as const;
  const forward = linkPath(a, b, 0);
  const back = step === 4;

  // Stack the bars from the bottom.
  let cumulative = 0;
  const bars = scene.segments.map((seg, i) => {
    const y1 = yOf(cumulative);
    cumulative += seg.tokens;
    const y0 = yOf(cumulative);
    return { seg, i, y0, y1, h: r2(y1 - y0) };
  });
  const D = FACE.depth;
  const front = FACE.x1 - FACE.x0;
  const grow = reduced ? undefined : { transition: "y 400ms ease, height 400ms ease" };

  const starRow = scene.ruleWhere === "prompt" || scene.ruleWhere === "risk" ? (step <= 3 ? "history" : "") : scene.ruleWhere === "claude" ? "claude" : "";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={HARNESS.x} y={HARNESS.y + 43} w={90} active />
        <Tile x={454} y={392} w={176} active={nearLimit && step === 3} />

        {/* The window slab. */}
        <polygon points={`${FACE.x0},${FACE.top} ${FACE.x1},${FACE.top} ${FACE.x1 + D},${FACE.top - D / 2} ${FACE.x0 + D},${FACE.top - D / 2}`} fill="#fffaf2" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        <rect x={FACE.x0} y={FACE.top} width={front} height={FACE.bottom - FACE.top} fill="#fffaf2" />
        <polygon points={`${FACE.x1},${FACE.top} ${FACE.x1 + D},${FACE.top - D / 2} ${FACE.x1 + D},${FACE.bottom - D / 2} ${FACE.x1},${FACE.bottom}`} fill="#efe6d8" />
        {bars.map(({ seg, i, y0, y1, h }) => (
          <g key={i}>
            <rect x={FACE.x0} y={y0} width={front} height={h} fill={COLOUR[seg.kind]} stroke="#46413b" strokeWidth="1" style={grow} />
            <polygon points={`${FACE.x1},${y0} ${FACE.x1 + D},${r2(y0 - D / 2)} ${FACE.x1 + D},${r2(y1 - D / 2)} ${FACE.x1},${y1}`} fill={COLOUR[seg.kind]} stroke="#46413b" strokeWidth="1" />
            <polygon points={`${FACE.x1},${y0} ${FACE.x1 + D},${r2(y0 - D / 2)} ${FACE.x1 + D},${r2(y1 - D / 2)} ${FACE.x1},${y1}`} fill="#503c23" opacity="0.14" />
            {i === lastIndex && h > 2 ? <rect x={FACE.x0} y={y0} width={front} height={h} fill="none" stroke="#d0683a" strokeWidth="3" style={grow} /> : null}
          </g>
        ))}
        {step === 4 ? (
          <g>
            <rect x={FACE.x0} y={yOf(scene.was)} width={front} height={r2(yOf(cumulative) - yOf(scene.was))} fill="none" stroke="#46413b" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.7" />
            <text x={FACE.x0 + front / 2} y={r2((yOf(scene.was) + yOf(cumulative)) / 2 + 4)} textAnchor="middle" fontSize="13" fontWeight="700" fill="#34302b">
              <SvgT en="history → summary" bn="হিস্ট্রি → সারাংশ" />
            </text>
          </g>
        ) : null}
        <rect x={FACE.x0} y={FACE.top} width={front} height={FACE.bottom - FACE.top} fill="none" stroke="#46413b" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points={`${FACE.x1},${FACE.top} ${FACE.x1 + D},${FACE.top - D / 2} ${FACE.x1 + D},${FACE.bottom - D / 2} ${FACE.x1},${FACE.bottom}`} fill="none" stroke="#46413b" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1={FACE.x0} x2={FACE.x1 + D} y1={yOf(THRESHOLD)} y2={r2(yOf(THRESHOLD) - D / 2)} stroke="#d0683a" strokeWidth="2.5" strokeDasharray="6 5" />

        <Pill x={275} y={50} en={`limit ${fmtK(LIMIT)}`} bn={`সীমা ${fmtK(LIMIT)}`} />
        <Pill x={262} y={yOf(THRESHOLD) + 6} en={`compact at ${fmtK(THRESHOLD)}`} bn={`সংক্ষেপ ${fmtK(THRESHOLD)}`} />
        <Pill className="dts-hop" x={454} y={424} en={`${fmtK(scene.used)} / ${fmtK(LIMIT)} · ${percent(scene.used)}%`} bn={`${fmtK(scene.used)} / ${fmtK(LIMIT)} · ${percent(scene.used)}%`} tone={nearLimit ? "paper" : "green"} />

        {/* The harness that builds each request. */}
        <Link id="bc-link" from={a} to={b} state={back ? "response" : "request"} bend={0} />
        {!reduced ? <Traveller path={forward} reverse={back} colour={back ? "#4f9a58" : "#d0683a"} /> : null}
        <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={HARNESS.y - 22} en={`turn ${scene.turn}`} bn={`টার্ন ${scene.turn}`} />
        <IsoCube x={HARNESS.x} y={HARNESS.y} w={HARNESS.w} tone="blue" icon="steps" active lines={[<SvgT key="a" en="Harness" bn="হারনেস" />]} />
        {note ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y - HARNESS.w * 1.155 - 18} en={note.en} bn={note.bn} /> : null}
        {compacted && step === 4 ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y + 112} en="compaction" bn="compaction" tone="green" /> : null}

        {/* The legend. */}
        {ROWS.map((row, i) => {
          const tokens = scene.segments.filter((s) => row.kinds.includes(s.kind)).reduce((t, s) => t + s.tokens, 0);
          const summaryOnly = row.key === "history" && scene.segments.some((s) => s.kind === "summary");
          const y = 108 + i * 30;
          return (
            <g key={row.key} opacity={tokens > 0 ? 1 : 0.4}>
              <rect x={602} y={y - 11} width={14} height={14} rx={3} fill={row.colour} stroke="#46413b" strokeWidth="1.5" />
              <text x={624} y={y} fontSize="12.5" fontWeight="700" fill="#1d1b18">
                <SvgT en={summaryOnly ? "Summary" : row.en} bn={summaryOnly ? "সারাংশ" : row.bn} />
              </text>
              <text x={790} y={y} textAnchor="end" fontSize="12.5" fontWeight="700" fill="#34302b">
                {fmtK(tokens)}
              </text>
              {starRow === row.key ? (
                <text x={588} y={y} textAnchor="middle" fontSize="14" fontWeight="800" fill="#d0683a">
                  ★
                </text>
              ) : null}
            </g>
          );
        })}

        {/* The rule. */}
        <Pill x={693} y={290} en="Rule: do not edit tests" bn="নিয়ম: test edit নয়" tone={rule.green ? "green" : "paper"} />
        <Pill className="dts-hop" x={693} y={326} en={rule.en} bn={rule.bn} tone={rule.green ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex w-full items-center justify-between gap-3 text-sm">
          <span>
            <T en="One big tool output" bn="একটা বড় টুল আউটপুট" />: <strong>{sizeText}</strong> <T en="tokens (example)" bn="token (উদাহরণ)" />
          </span>
        </label>
        <input
          type="range"
          min={SIZE_MIN}
          max={SIZE_MAX}
          step={SIZE_STEP}
          value={size}
          aria-label={sliderLabel}
          onChange={(e) => {
            const v = clampSize(Number(e.target.value));
            setSize(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
