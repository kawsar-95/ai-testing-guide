"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BASELINE_TOTAL, CAP_TOKENS, DEFAULT_TOGGLES, GATE, LIMIT_USD, REQUESTS, SYSTEM_TOKENS, billAt, usd, type Toggles } from "@/lib/visuals/cost-optimization";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, Tile, Traveller, SvgT, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 150 };
const MODEL = { x: 430, y: 150, w: 56 };
const CACHE = { x: 680, y: 150, w: 46 };
const BASE = 440;
const HALF_W = 34;
const HALF_D = 17;
/** Pixels of column height for each dollar. */
const SCALE = 1.2;
const COL = { input: 120, cached: 270, output: 420, total: 590 } as const;
const FILL = { input: "#f0c460", cached: "#9dbde4", output: "#c7b5e6" } as const;

/** One isometric bar standing on (x, base): a left face, a right face and a top. */
function Prism({ x, base, h, fill }: { x: number; base: number; h: number; fill: string }) {
  if (h <= 0) return null;
  const w = HALF_W;
  const d = HALF_D;
  const left = `${x - w},${base} ${x},${base + d} ${x},${base + d - h} ${x - w},${base - h}`;
  const right = `${x},${base + d} ${x + w},${base} ${x + w},${base - h} ${x},${base + d - h}`;
  const top = `${x},${base - d - h} ${x + w},${base - h} ${x},${base + d - h} ${x - w},${base - h}`;
  return (
    <g stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round">
      <polygon points={left} fill={fill} />
      <polygon points={right} fill={fill} />
      <polygon points={right} fill="#503c23" fillOpacity="0.14" />
      <polygon points={top} fill={fill} />
      <polygon points={top} fill="#ffffff" fillOpacity="0.4" />
    </g>
  );
}

const px = (usdValue: number): number => (usdValue > 0 ? Math.max(3, Math.round(usdValue * SCALE * 100) / 100) : 0);

/** The daily bill as bars, with three levers (cache, batch, cap) and a slider for the cached tokens. */
export function CostOptimizationStage({ step, reduced, onLive }: StageProps) {
  const [toggles, setToggles] = useState<Toggles>(DEFAULT_TOGGLES);
  const bill = billAt(step, toggles);
  const showPrices = step >= 1;
  const cacheActive = bill.cachedTokens > 0;
  const hOut = px(bill.output);
  const hIn = px(bill.input);
  const hCached = px(bill.cached);
  const totalH = hOut + hIn + hCached;
  const ghostH = Math.round(BASELINE_TOTAL * SCALE * 100) / 100;
  const limitY = BASE - LIMIT_USD * SCALE;
  const missStep = step >= GATE.miss;

  const label = useBn(`Daily bill ${usd(bill.total)}, baseline ${usd(BASELINE_TOTAL)}`, `দৈনিক বিল ${usd(bill.total)}, শুরুতে ${usd(BASELINE_TOTAL)}`);
  const group = useBn("Levers", "উপায়গুলো");
  const cacheName = useBn("Cache", "ক্যাশ");
  const batchName = useBn("Batch", "ব্যাচ");
  const capName = useBn("Cap", "সীমা");
  const sliderName = useBn("Cached tokens", "ক্যাশ করা টোকেন");

  const update = (next: Toggles) => {
    setToggles(next);
    onLive(next);
  };

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const a2 = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const b2 = [CACHE.x - CACHE.w - 10, CACHE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(b2, a2, 0);

  const cols: { key: "input" | "cached" | "output"; x: number; usd: number; h: number; en: string; bn: string }[] = [
    { key: "input", x: COL.input, usd: bill.input, h: hIn, en: showPrices ? "Input · $2" : "Input", bn: showPrices ? "ইনপুট · $2" : "ইনপুট" },
    { key: "cached", x: COL.cached, usd: bill.cached, h: hCached, en: showPrices && step >= GATE.cache ? "Cached · $0.10" : "Cached", bn: showPrices && step >= GATE.cache ? "ক্যাশ · $0.10" : "ক্যাশ" },
    { key: "output", x: COL.output, usd: bill.output, h: hOut, en: showPrices ? "Output · $10" : "Output", bn: showPrices ? "আউটপুট · $10" : "আউটপুট" },
  ];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        <Tile x={CACHE.x} y={CACHE.y + CACHE.w * 0.75} w={CACHE.w * 1.55} active={cacheActive} />

        <Link id="co-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="co-link-cache" from={b2} to={a2} state={cacheActive ? "response" : "skipped"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && cacheActive ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 28} en={`${REQUESTS} req`} bn={`${REQUESTS} অনুরোধ`} />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 28} en={cacheActive ? "$0.10 / MTok" : "no reads"} bn={cacheActive ? "$0.10 / MTok" : "রিড নেই"} tone={cacheActive ? "green" : "paper"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="App" bn="অ্যাপ" tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="globe" active lines={[<SvgT key="a" en="Model" bn="মডেল" />, <SvgT key="b" en="Sonnet 5.5" bn="Sonnet 5.5" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en="3,000 in · 500 out" bn="3,000 ইন · 500 আউট" />
        {bill.batch ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 90} en="batch · 50 % off" bn="ব্যাচ · 50 % ছাড়" tone="green" /> : null}
        {bill.capped ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 120} en={`cap · ${CAP_TOKENS} tokens`} bn={`সীমা · ${CAP_TOKENS} টোকেন`} /> : null}
        {step >= GATE.limit ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 150} en={bill.overLimit ? "over limit · stops" : "under the limit"} bn={bill.overLimit ? "সীমা পার · থামে" : "সীমার নিচে"} tone={bill.overLimit ? "paper" : "green"} /> : null}

        <IsoCube x={CACHE.x} y={CACHE.y} w={CACHE.w} tone="blue" icon="db" dim={!cacheActive} lines={[<SvgT key="a" en="Cache" bn="ক্যাশ" />]} />
        <Pill className="dts-hop" x={CACHE.x} y={CACHE.y - CACHE.w * 1.155 - 18} en={`${bill.cachedTokens} / ${SYSTEM_TOKENS}`} bn={`${bill.cachedTokens} / ${SYSTEM_TOKENS}`} tone={cacheActive ? "green" : "paper"} />
        {missStep ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y + 90} en="prefix changed" bn="প্রিফিক্স বদলেছে" /> : null}

        {/* The bars: input, cached, output, and the day total as a stack. */}
        {([COL.input, COL.cached, COL.output, COL.total] as const).map((x) => (
          <Tile key={x} x={x} y={BASE} w={62} active={x === COL.total} />
        ))}
        {cols.map((c) => (
          <g key={c.key}>
            <Prism x={c.x} base={BASE} h={c.h} fill={FILL[c.key]} />
            <Pill className="dts-hop" x={c.x} y={BASE - c.h - HALF_D - 20} en={usd(c.usd)} bn={usd(c.usd)} />
            <Pill x={c.x} y={BASE + 52} en={c.en} bn={c.bn} />
          </g>
        ))}

        {totalH < ghostH ? (
          <g fill="none" stroke="#8a8174" strokeWidth="1.6" strokeDasharray="5 5" strokeLinejoin="round">
            <path d={`M${COL.total - HALF_W} ${BASE}V${BASE - ghostH}L${COL.total} ${BASE - ghostH - HALF_D}L${COL.total + HALF_W} ${BASE - ghostH}V${BASE}`} />
            <path d={`M${COL.total - HALF_W} ${BASE - ghostH}L${COL.total} ${BASE - ghostH + HALF_D}L${COL.total + HALF_W} ${BASE - ghostH}`} />
          </g>
        ) : null}
        <Prism x={COL.total} base={BASE} h={hOut} fill={FILL.output} />
        <Prism x={COL.total} base={BASE - hOut} h={hIn} fill={FILL.input} />
        <Prism x={COL.total} base={BASE - hOut - hIn} h={hCached} fill={FILL.cached} />
        <Pill className="dts-hop" x={COL.total} y={BASE - totalH - HALF_D - 20} en={bill.overLimit ? `${usd(bill.total)} · over limit` : usd(bill.total)} bn={bill.overLimit ? `${usd(bill.total)} · সীমা পার` : usd(bill.total)} tone={bill.overLimit ? "paper" : "green"} />
        <Pill x={COL.total} y={BASE + 52} en="Day total" bn="দিনের মোট" tone="green" />
        {totalH < ghostH ? <Pill className="dts-hop" x={735} y={BASE - ghostH - HALF_D - 20} en={`was ${usd(BASELINE_TOTAL)}`} bn={`আগে ${usd(BASELINE_TOTAL)}`} /> : null}
        {step >= GATE.limit ? (
          <g>
            <line x1={COL.total + 45} x2={680} y1={limitY} y2={limitY} stroke="#d0683a" strokeWidth="2.4" strokeDasharray="6 5" />
            <Pill x={735} y={limitY} en={`limit ${usd(LIMIT_USD)}`} bn={`সীমা ${usd(LIMIT_USD)}`} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={toggles.cache} aria-label={cacheName} onClick={() => update({ ...toggles, cache: !toggles.cache })}>
          <T en="Cache" bn="ক্যাশ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={toggles.batch} aria-label={batchName} onClick={() => update({ ...toggles, batch: !toggles.batch })}>
          <T en="Batch" bn="ব্যাচ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={toggles.cap} aria-label={capName} onClick={() => update({ ...toggles, cap: !toggles.cap })}>
          <T en="Cap" bn="সীমা" />
        </button>
        <label>
          <T en="Cached tokens" bn="ক্যাশ করা টোকেন" />{" "}
          <input type="range" min={0} max={SYSTEM_TOKENS} step={500} value={toggles.cached} disabled={missStep} aria-label={sliderName} onChange={(e) => update({ ...toggles, cached: Number(e.target.value) })} /> {toggles.cached}
        </label>
      </div>
    </div>
  );
}
