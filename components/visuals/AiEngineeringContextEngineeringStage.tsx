"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_PAGES, MAX_PAGES, WINDOW_TOKENS, blocks, cachedShare, formatTokens, overflowBy, prefixTokens, specPages, totalTokens, type BlockId,
} from "@/lib/visuals/ai-engineering-context-engineering";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile } from "./iso";
import type { StageProps } from "./StepVisual";

const CX = 335;
const HALF = 105;
const DEPTH = 17;
const GAP = 6;
const TOP = 62;
const CACHE = { x: 650, y: 120 };
const MODEL = { x: 650, y: 320 };
const GAUGE = { x: CX - 100, y: 408, w: 200 };

const LOOK: Record<BlockId, { top: string; side: string; en: string; bn: string }> = {
  timestamp: { top: "#ffd9cc", side: "#e0997f", en: "timestamp", bn: "টাইমস্ট্যাম্প" },
  system: { top: "#f2ebfa", side: "#c7b5e6", en: "System prompt", bn: "সিস্টেম প্রম্পট" },
  examples: { top: "#f2ebfa", side: "#c7b5e6", en: "3 examples", bn: "3টা উদাহরণ" },
  spec: { top: "#e8f1fb", side: "#9dbde4", en: "API spec", bn: "API স্পেক" },
  plans: { top: "#e8f1fb", side: "#9dbde4", en: "40 test plans", bn: "40 টেস্ট প্ল্যান" },
  story: { top: "#fff1c4", side: "#f0c460", en: "User story", bn: "ইউজার স্টোরি" },
  criteria: { top: "#fde2c4", side: "#e8a867", en: "Criteria", bn: "criteria" },
};

/** The thickness of a slab: the spec grows with its pages. */
function thick(id: BlockId, pages: number): number {
  if (id === "spec") return 8 + Math.round((pages / MAX_PAGES) * 40);
  if (id === "plans") return 26;
  return 14;
}

/** The point halfway along a link curve, rounded. */
function mid(a: readonly [number, number], b: readonly [number, number], bend = 0.18): readonly [number, number] {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((a[0] + 2 * cx + b[0]) / 4), Math.round((a[1] + 2 * cy + b[1]) / 4)];
}

const HEADER: readonly { en: string; bn: string }[] = [
  { en: "everything stuffed in", bn: "সব ঠেসে দেওয়া" },
  { en: "over the window · context rot", bn: "উইন্ডো পেরিয়ে · context rot" },
  { en: "stable parts first", bn: "স্থির অংশ আগে" },
  { en: "story goes last", bn: "স্টোরি শেষে" },
  { en: "load 2 endpoints on demand", bn: "2টা endpoint দরকারে" },
  { en: "count tokens before send", bn: "পাঠানোর আগে টোকেন গোনা" },
  { en: "key text at the edges", bn: "জরুরি টেক্সট কিনারায়" },
  { en: "prefix changed: cache miss", bn: "প্রিফিক্স বদলাল: ক্যাশে নেই" },
];

/** The prompt as a stack of slabs in a window, a cache, and a slider for the pages of spec. */
export function AiEngineeringContextEngineeringStage({ step, reduced, onLive }: StageProps) {
  const [pages, setPages] = useState(DEFAULT_PAGES);
  const list = blocks(step, pages);
  const total = totalTokens(step, pages);
  const prefix = prefixTokens(step, pages);
  const over = overflowBy(step, pages);
  const share = cachedShare(step, pages);
  const shown = specPages(step, pages);
  const ratio = total / WINDOW_TOKENS;
  const fill = Math.min(ratio, 1) * GAUGE.w;
  const spill = ratio > 1 ? Math.min((ratio - 1) * GAUGE.w, 60) : 0;
  const hit = prefix > 0;
  const header = HEADER[Math.max(0, Math.min(HEADER.length - 1, step))] ?? HEADER[0];

  const label = useBn("Context window packed with blocks, a cache and a model", "ব্লক দিয়ে ভরা কনটেক্সট উইন্ডো, একটা ক্যাশ আর একটা মডেল");
  const group = useBn("Pages of API spec", "API স্পেকের পৃষ্ঠা");
  const sliderLabel = useBn("Pages of API spec in the context", "কনটেক্সটে API স্পেকের পৃষ্ঠা");

  const cacheFrom: readonly [number, number] = [CX + HALF + 12, 150];
  const cacheTo: readonly [number, number] = [CACHE.x - 54, CACHE.y + 2];
  const modelFrom: readonly [number, number] = [CX + HALF + 12, 250];
  const modelTo: readonly [number, number] = [MODEL.x - 54, MODEL.y + 2];
  const cacheMid = mid(cacheFrom, cacheTo);
  const modelMid = mid(modelFrom, modelTo);

  let cursor = TOP;
  const slabs = list.map((b) => {
    const t = thick(b.id, shown);
    const cy = cursor + DEPTH;
    cursor += DEPTH * 2 + t + GAP;
    return { b, t, cy };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={100} y={360} w={104} active={step === 5} />
        <Tile x={CACHE.x} y={CACHE.y + 43} w={78} active={hit && step >= 2} />
        <Tile x={MODEL.x} y={MODEL.y + 43} w={78} active={step === 1 || step === 4} />

        <Link id="ctx-link-cache" from={cacheFrom} to={cacheTo} state={hit ? "request" : "skipped"} />
        <Link id="ctx-link-model" from={modelFrom} to={modelTo} state={step === 1 && over > 0 ? "idle" : "request"} />
        {hit ? <Pill className="dts-hop" x={cacheMid[0]} y={cacheMid[1]} en={`cached ${formatTokens(prefix)}`} bn={`ক্যাশে ${formatTokens(prefix)}`} tone="green" /> : null}
        <Pill className="dts-hop" x={modelMid[0]} y={modelMid[1]} en={`${formatTokens(total)} tokens`} bn={`${formatTokens(total)} টোকেন`} />

        <IsoLaptop x={100} y={335} active={step === 5} />
        <Pill x={100} y={408} en="test-case app" bn="টেস্ট-কেস অ্যাপ" tone="green" />
        {step === 5 ? <Pill className="dts-hop" x={100} y={225} en={`count_tokens: ${formatTokens(total)}`} bn={`টোকেন গোনা: ${formatTokens(total)}`} /> : null}

        {slabs.map(({ b, t, cy }) => {
          const look = LOOK[b.id];
          const cached = hit && (b.id === "system" || b.id === "examples");
          const bad = b.id === "timestamp";
          const edge = step === 6 && b.id === "criteria";
          const stroke = cached ? "#4f9a58" : bad ? "#d0683a" : "#46413b";
          const sw = cached || bad || edge ? 3 : 2;
          const name = b.id === "spec" && step >= 4 ? { en: "get_endpoint_spec", bn: "get_endpoint_spec" } : { en: look.en, bn: look.bn };
          return (
            <g key={b.id} style={{ transform: `translateY(${cy}px)`, transition: reduced ? undefined : "transform 400ms ease" }}>
              <polygon points={`${CX - HALF},0 ${CX},${DEPTH} ${CX},${DEPTH + t} ${CX - HALF},${t}`} fill={look.side} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
              <polygon points={`${CX},${DEPTH} ${CX + HALF},0 ${CX + HALF},${t} ${CX},${DEPTH + t}`} fill={look.side} opacity="0.85" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
              <polygon points={`${CX},${-DEPTH} ${CX + HALF},0 ${CX},${DEPTH} ${CX - HALF},0`} fill={look.top} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
              <text x={CX} y={4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d1b18">
                <SvgT en={`${name.en} · ${formatTokens(b.tokens)}`} bn={`${name.bn} · ${formatTokens(b.tokens)}`} />
              </text>
            </g>
          );
        })}

        <rect x={GAUGE.x} y={GAUGE.y} width={GAUGE.w} height="14" rx="7" fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
        <rect x={GAUGE.x} y={GAUGE.y} width={Math.max(fill, 0)} height="14" rx="7" fill={over > 0 ? "#d0683a" : "#9dbde4"} stroke="#46413b" strokeWidth="2" />
        {spill > 0 ? <rect x={GAUGE.x + GAUGE.w - 2} y={GAUGE.y} width={spill} height="14" rx="4" fill="#d0683a" stroke="#46413b" strokeWidth="2" /> : null}
        <path d={`M${GAUGE.x + GAUGE.w} ${GAUGE.y - 5}V${GAUGE.y + 19}`} stroke="#1d1b18" strokeWidth="2" strokeDasharray="3 3" />
        <Pill x={CX} y={448} en={`window ${formatTokens(WINDOW_TOKENS)} (example)`} bn={`উইন্ডো ${formatTokens(WINDOW_TOKENS)} (উদাহরণ)`} />

        <Pill className="dts-hop" x={CX} y={26} en={header.en} bn={header.bn} tone={step === 7 || (step === 1 && over > 0) ? "paper" : "green"} />

        <IsoCube x={CACHE.x} y={CACHE.y} w={50} tone="green" icon="db" active={hit && step >= 2} dim={!hit} lines={[<SvgT key="c" en="Cache" bn="ক্যাশ" />]} />
        <IsoCube x={MODEL.x} y={MODEL.y} w={50} tone="blue" icon="server" active={step === 1 || step === 4} lines={[<SvgT key="m" en="Model" bn="মডেল" />]} />
        {step >= 2 ? (
          <Pill className="dts-hop" x={CACHE.x} y={CACHE.y + 82} en={hit ? `kept 5 min · ${share}%` : "cache miss"} bn={hit ? `5 মিনিট · ${share}%` : "ক্যাশে নেই"} tone={hit ? "green" : "paper"} />
        ) : null}
        {step <= 1 ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 82} en="slow · wrong endpoint" bn="ধীর · ভুল endpoint" /> : null}
        {step >= 4 && step !== 7 ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 82} en="faster · cheaper" bn="দ্রুত · সস্তা" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Pages of API spec" bn="API স্পেকের পৃষ্ঠা" />: <strong>{pages}</strong>
            {step >= 4 ? (
              <>
                {" "}
                (<T en="loaded" bn="লোড হয়" />: <strong>{shown}</strong>)
              </>
            ) : null}
          </span>
          <input
            type="range"
            min={0}
            max={MAX_PAGES}
            step={10}
            value={pages}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setPages(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
