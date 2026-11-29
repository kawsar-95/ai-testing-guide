"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BATCH_PRICE_PCT, CAP, DEGRADE_MAX, LOAD_MAX, LOAD_MIN, LOAD_STEP, callsPerMin, capacityPct, clampLoad, errorsPerMin, hitsPerMin, loadAtStep, modeFor, type Mode } from "@/lib/visuals/system-design";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 80, y: 150 };
const API = { x: 290, y: 150, w: 44 };
const ROUTER = { x: 450, y: 150, w: 44 };
const CACHE = { x: 690, y: 70, w: 38 };
const RAG = { x: 690, y: 250, w: 44 };
const BATCH = { x: 290, y: 340, w: 38 };
const JOB = { x: 100, y: 340 };
const BAR = { x: 470, y: 388, w: 300, h: 18 };

const MODE_TONE: Record<Mode, Tone> = { full: "blue", degraded: "yellow", errors: "violet" };
const r2 = (n: number) => Math.round(n * 100) / 100;

type Pt = readonly [number, number];
/** Where a link meets a shape: on its edge, toward the other end. */
function edge(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}
const mid = (a: Pt, b: Pt): Pt => [r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2)];

const C_LAPTOP: Pt = [LAPTOP.x, LAPTOP.y];
const C_API: Pt = [API.x, API.y];
const C_ROUTER: Pt = [ROUTER.x, ROUTER.y];
const C_CACHE: Pt = [CACHE.x, CACHE.y];
const C_RAG: Pt = [RAG.x, RAG.y];
const C_BATCH: Pt = [BATCH.x, BATCH.y];

const L_IN = [edge(C_LAPTOP, 80, C_API), edge(C_API, API.w + 10, C_LAPTOP)] as const;
const L_ROUTE = [edge(C_API, API.w + 10, C_ROUTER), edge(C_ROUTER, ROUTER.w + 10, C_API)] as const;
const L_CACHE = [edge(C_ROUTER, ROUTER.w + 10, C_CACHE), edge(C_CACHE, CACHE.w + 10, C_ROUTER)] as const;
const L_RAG = [edge(C_ROUTER, ROUTER.w + 10, C_RAG), edge(C_RAG, RAG.w + 10, C_ROUTER)] as const;
const L_BATCH = [[JOB.x + 58, JOB.y] as Pt, edge(C_BATCH, BATCH.w + 10, [JOB.x, JOB.y])] as const;

/** The request path, then a slider for the traffic. The cache, the degraded path and the errors follow the rules in lib/visuals/system-design.ts. */
export function SystemDesignStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const load = clampLoad(picked ?? loadAtStep(step));
  const hits = hitsPerMin(load);
  const calls = callsPerMin(load);
  const pct = capacityPct(load);
  const errors = errorsPerMin(load);
  const mode: Mode = step >= 4 ? modeFor(load) : "full";
  const showBar = step >= 4;

  const label = useBn(`System design: ${load} requests a minute, ${calls} model calls, mode ${mode}`, `সিস্টেম ডিজাইন: মিনিটে ${load}টা অনুরোধ, ${calls}টা মডেল কল, মোড ${mode}`);
  const group = useBn("Traffic", "ট্রাফিক");
  const sliderLabel = useBn("Traffic in requests a minute", "মিনিটে অনুরোধের ট্রাফিক");

  const routerOn = step >= 1;
  const ragOn = step >= 2;
  const batchOn = step >= 3;
  const dots = !reduced;

  const barX = (v: number) => r2(BAR.x + (Math.min(v, 200) / 200) * BAR.w);
  const fillW = r2(Math.max(2, barX(pct) - BAR.x));
  const fillColour = mode === "full" ? "#4f9a58" : mode === "degraded" ? "#e0b040" : "#d0683a";

  const ragNote =
    mode === "full" ? { en: "retrieve · rerank · LLM", bn: "খোঁজা · সাজানো · LLM" } : mode === "degraded" ? { en: "small model · fewer chunks", bn: "ছোট মডেল · কম chunk" } : { en: `errors · ${errors}/min`, bn: `এরর · ${errors}/মিনিট` };
  const ragName = mode === "full" ? { en: "full", bn: "পূর্ণ" } : mode === "degraded" ? { en: "degraded", bn: "degraded" } : { en: "errors", bn: "এরর" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 0} />
        <Tile x={ROUTER.x} y={ROUTER.y + ROUTER.w * 0.75} w={ROUTER.w * 1.55} active={step === 1} />
        <Tile x={CACHE.x} y={CACHE.y + CACHE.w * 0.75} w={CACHE.w * 1.55} active={step === 1} />
        <Tile x={RAG.x} y={RAG.y + RAG.w * 0.75} w={RAG.w * 1.55} active={step === 2 || step >= 4} />
        <Tile x={BATCH.x} y={BATCH.y + BATCH.w * 0.75} w={BATCH.w * 1.55} active={step === 3} />

        <Link id="sd-link-in" from={L_IN[0]} to={L_IN[1]} state="request" bend={0} />
        <Link id="sd-link-route" from={L_ROUTE[0]} to={L_ROUTE[1]} state={routerOn ? "request" : "idle"} bend={0} />
        <Link id="sd-link-cache" from={L_CACHE[0]} to={L_CACHE[1]} state={routerOn ? "response" : "idle"} bend={0} />
        <Link id="sd-link-rag" from={L_RAG[0]} to={L_RAG[1]} state={ragOn ? "request" : "idle"} bend={0} />
        <Link id="sd-link-batch" from={L_BATCH[0]} to={L_BATCH[1]} state={batchOn ? "request" : "idle"} bend={0} />
        {dots ? <Traveller path={linkPath(L_IN[0], L_IN[1], 0)} colour="#d0683a" /> : null}
        {dots && routerOn ? <Traveller path={linkPath(L_ROUTE[0], L_ROUTE[1], 0)} colour="#d0683a" /> : null}
        {dots && routerOn ? <Traveller path={linkPath(L_CACHE[0], L_CACHE[1], 0)} colour="#4f9a58" /> : null}
        {dots && ragOn ? <Traveller path={linkPath(L_RAG[0], L_RAG[1], 0)} colour={mode === "errors" ? "#d0683a" : "#4f9a58"} /> : null}
        {dots && batchOn ? <Traveller path={linkPath(L_BATCH[0], L_BATCH[1], 0)} colour="#4f9a58" /> : null}

        <Pill className="dts-hop" x={mid(L_IN[0], L_IN[1])[0]} y={mid(L_IN[0], L_IN[1])[1] - 44} en={`${load} / min`} bn={`${load} / মিনিট`} />
        {routerOn ? <Pill className="dts-hop" x={mid(L_CACHE[0], L_CACHE[1])[0]} y={mid(L_CACHE[0], L_CACHE[1])[1] - 8} en={`${hits} / min`} bn={`${hits} / মিনিট`} tone="green" /> : null}
        {ragOn ? <Pill className="dts-hop" x={mid(L_RAG[0], L_RAG[1])[0]} y={mid(L_RAG[0], L_RAG[1])[1] + 6} en={`${calls} / min`} bn={`${calls} / মিনিট`} tone={mode === "full" ? "green" : "paper"} /> : null}
        {batchOn ? <Pill className="dts-hop" x={mid(L_BATCH[0], L_BATCH[1])[0]} y={mid(L_BATCH[0], L_BATCH[1])[1] - 26} en={`${BATCH_PRICE_PCT}% price`} bn={`${BATCH_PRICE_PCT}% দাম`} tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="user" bn="ব্যবহারকারী" tone="green" />

        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="steps" active={step === 0} lines={[<SvgT key="a" en="API" bn="API" />]} />
        <Pill className="dts-hop" x={API.x} y={API.y + API.w * 1.155 + 22} en="limit · auth · log" bn="লিমিট · auth · লগ" />

        <IsoCube x={ROUTER.x} y={ROUTER.y} w={ROUTER.w} tone="violet" icon="change" dim={!routerOn} active={step === 1} lines={[<SvgT key="a" en="Router" bn="router" />]} />
        {routerOn ? <Pill className="dts-hop" x={ROUTER.x} y={ROUTER.y - ROUTER.w * 1.155 - 18} en="FAQ or RAG?" bn="FAQ না RAG?" /> : null}

        <IsoCube x={CACHE.x} y={CACHE.y} w={CACHE.w} tone="green" icon="db" dim={!routerOn} active={step === 1} lines={[<SvgT key="a" en="FAQ cache" bn="FAQ ক্যাশ" />]} />
        {routerOn ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y + CACHE.w * 1.155 + 22} en={`hit rate ${Math.round((hits / load) * 100)}%`} bn={`হিট হার ${Math.round((hits / load) * 100)}%`} tone="green" /> : null}

        <IsoCube x={RAG.x} y={RAG.y} w={RAG.w} tone={ragOn ? MODE_TONE[mode] : "blue"} icon="globe" dim={!ragOn || mode === "errors"} active={step === 2 || step >= 4} lines={[<SvgT key="a" en="RAG path" bn="RAG পথ" />, <SvgT key="b" en={ragName.en} bn={ragName.bn} />]} />
        {ragOn ? <Pill className="dts-hop" x={RAG.x - 8} y={RAG.y + RAG.w * 1.155 + 22} en={ragNote.en} bn={ragNote.bn} tone={mode === "full" ? "green" : "paper"} /> : null}

        <g opacity={batchOn ? 1 : 0.3}>
          <Pill x={JOB.x} y={JOB.y} en="nightly job" bn="রাতের জব" />
          <IsoCube x={BATCH.x} y={BATCH.y} w={BATCH.w} tone="blue" icon="download" active={step === 3} dim={!batchOn} lines={[<SvgT key="a" en="Batch API" bn="batch API" />]} />
          {batchOn ? <Pill className="dts-hop" x={BATCH.x} y={BATCH.y + BATCH.w * 1.155 + 22} en="not live" bn="লাইভ নয়" /> : null}
        </g>

        {showBar ? (
          <g>
            <text x={BAR.x} y={BAR.y - 14} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`model calls ${calls} / ${CAP} per min`} bn={`মডেল কল ${calls} / ${CAP} প্রতি মিনিট`} />
            </text>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth="2" />
            <rect x={barX(100)} y={BAR.y} width={r2(barX(150) - barX(100))} height={BAR.h} fill="#e0b040" opacity="0.28" />
            <rect x={barX(150)} y={BAR.y} width={r2(BAR.x + BAR.w - barX(150))} height={BAR.h} rx={6} fill="#d0683a" opacity="0.22" />
            <rect x={BAR.x + 2} y={BAR.y + 2} width={fillW - 2 > 0 ? r2(fillW - 2) : 0} height={BAR.h - 4} rx={4} fill={fillColour} style={reduced ? undefined : { transition: "width 300ms ease, fill 300ms ease" }} />
            <path d={`M${barX(100)} ${BAR.y - 4}V${BAR.y + BAR.h + 4}M${barX(150)} ${BAR.y - 4}V${BAR.y + BAR.h + 4}`} stroke="#1d1b18" strokeWidth="2" />
            <text x={barX(100)} y={BAR.y + BAR.h + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
              <SvgT en={`limit ${CAP}`} bn={`সীমা ${CAP}`} />
            </text>
            <text x={barX(150)} y={BAR.y + BAR.h + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
              <SvgT en={`${DEGRADE_MAX}`} bn={`${DEGRADE_MAX}`} />
            </text>
            <text x={BAR.x} y={BAR.y + BAR.h + 20} fontSize="11" fill="#34302b">
              <SvgT en="0" bn="0" />
            </text>
            <Pill x={450 + 60} y={BAR.y + BAR.h + 56} en={mode === "full" ? "full RAG" : mode === "degraded" ? "degraded" : "errors"} bn={mode === "full" ? "পূর্ণ RAG" : mode === "degraded" ? "degraded" : "এরর"} tone={mode === "full" ? "green" : "paper"} />
            <text x={barX(0) + 150} y={BAR.y + BAR.h + 60} fontSize="12" fill="#34302b" textAnchor="start">
              <SvgT en={`used ${pct}%`} bn={`ব্যবহার ${pct}%`} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Traffic (requests/min, example)" bn="ট্রাফিক (অনুরোধ/মিনিট, উদাহরণ)" />: <strong>{load}</strong>
          </span>
          <input
            type="range"
            min={LOAD_MIN}
            max={LOAD_MAX}
            step={LOAD_STEP}
            value={load}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampLoad(Number(e.target.value));
              setPicked(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
