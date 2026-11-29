"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_SLOW, FAST_MS, MAX_SLOW, MIN_SLOW, SLOW_MS, THRESHOLD_MS, TOTAL, clampSlow, shows, statsFor } from "@/lib/visuals/k6-reading-results";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 100 };
const GATE = { x: 690, y: 100, w: 52 };

/** Chart geometry: time runs left to right, from 0 to 3000 ms. */
const X0 = 90;
const PER_MS = 620 / SLOW_MS;
const BASE = 368;
const PER_REQUEST = 1.3;
const BAR_W = 40;
const DX = 10;
const DY = -6;
const ROW = { med: 420, avg: 446, p95: 472, p99: 498 } as const;

function xOf(ms: number): number {
  return Math.round((X0 + ms * PER_MS) * 100) / 100;
}

function clampX(x: number): number {
  return Math.max(75, Math.min(740, x));
}

/** A bar with a front, a side and a top face; `count` is the number of requests. */
function Bar({ cx, count, fill, thick }: { cx: number; count: number; fill: string; thick: boolean }) {
  const h = Math.max(3, Math.round(count * PER_REQUEST * 100) / 100);
  const l = cx - BAR_W / 2;
  const r = cx + BAR_W / 2;
  const top = BASE - h;
  const sw = thick ? 3 : 2;
  return (
    <g>
      <polygon points={`${r},${top} ${r + DX},${top + DY} ${r + DX},${BASE + DY} ${r},${BASE}`} fill="#1d1b18" opacity="0.28" />
      <polygon points={`${r},${top} ${r + DX},${top + DY} ${r + DX},${BASE + DY} ${r},${BASE}`} fill="none" stroke="#46413b" strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${l},${top} ${l + DX},${top + DY} ${r + DX},${top + DY} ${r},${top}`} fill="#ffffff" opacity="0.5" stroke="#46413b" strokeWidth={sw} strokeLinejoin="round" />
      <rect x={l} y={top} width={BAR_W} height={h} fill={fill} stroke="#46413b" strokeWidth={sw} />
    </g>
  );
}

/** The slow tail of 100 request times, as bars, with markers for the numbers k6 prints. */
export function K6ReadingResultsStage({ step, reduced, onLive }: StageProps) {
  const [slow, setSlow] = useState(DEFAULT_SLOW);
  const s = statsFor(slow);
  const g = shows(step);
  const passes = s.p95 < THRESHOLD_MS;
  const fastX = xOf(FAST_MS);
  const slowX = xOf(SLOW_MS);

  const label = useBn(
    `Bars of ${TOTAL} response times: ${s.fast} fast, ${s.slow} slow. Average ${s.avg} ms, p95 ${s.p95} ms`,
    `${TOTAL}টা সাড়ার সময়ের বার: ${s.fast}টা দ্রুত, ${s.slow}টা ধীর। গড় ${s.avg} ms, p95 ${s.p95} ms`,
  );
  const groupLabel = useBn("Slow requests", "ধীর অনুরোধ");
  const sliderLabel = useBn(`Slow requests out of ${TOTAL}`, `${TOTAL}টার মধ্যে ধীর অনুরোধ`);

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [GATE.x - GATE.w - 10, GATE.y] as const;
  const path1 = linkPath(a1, b1, 0);

  const markers: { key: string; ms: number; row: number; colour: string; en: string; bn: string; on: boolean }[] = [
    { key: "med", ms: s.med, row: ROW.med, colour: "#4f9a58", en: `med ${s.med} ms`, bn: `মিডিয়ান ${s.med} ms`, on: g.average },
    { key: "avg", ms: s.avg, row: ROW.avg, colour: "#d0683a", en: `avg ${s.avg} ms`, bn: `গড় ${s.avg} ms`, on: g.average },
    { key: "p95", ms: s.p95, row: ROW.p95, colour: "#1d1b18", en: `p95 ${s.p95} ms`, bn: `p95 ${s.p95} ms`, on: g.p95 },
    { key: "p99", ms: s.p99, row: ROW.p99, colour: "#7a5ea8", en: `p99 ${s.p99} ms`, bn: `p99 ${s.p99} ms`, on: g.p99 },
  ];
  const shown = markers.filter((m) => m.on);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 515" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={g.gate} />

        <Link id="k6rr-link" from={a1} to={b1} state="request" bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={(a1[1] + b1[1]) / 2} en={`${TOTAL} requests`} bn={`${TOTAL}টা অনুরোধ`} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="k6 run" bn="k6 রান" tone="green" />

        <IsoCube
          x={GATE.x}
          y={GATE.y}
          w={GATE.w}
          tone={!g.gate ? "violet" : passes ? "green" : "yellow"}
          icon="level"
          active={g.gate}
          dim={!g.gate}
          lines={[<SvgT key="a" en="Threshold" bn="থ্রেশহোল্ড" />, <SvgT key="b" en={`p(95)<${THRESHOLD_MS}`} bn={`p(95)<${THRESHOLD_MS}`} />]}
        />
        {g.gate ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + 92} en={`${s.p95} ms · ${passes ? "passed" : "failed"}`} bn={`${s.p95} ms · ${passes ? "সফল" : "ব্যর্থ"}`} tone={passes ? "green" : "paper"} /> : null}
        {g.order ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + 122} en="read first" bn="আগে পড়ুন" /> : null}

        {/* The chart: a slab, two bars, and the markers. */}
        <polygon points="50,372 750,372 764,360 64,360" fill="#dfeccb" fillOpacity="0.7" stroke="#b2d491" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="50,372 750,372 750,382 50,382" fill="#e3d8c8" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="750,372 764,360 764,370 750,382" fill="#d8cbb9" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />

        <Bar cx={fastX} count={s.fast} fill="#4f9a58" thick={false} />
        {s.slow > 0 ? <Bar cx={slowX} count={s.slow} fill="#d0683a" thick={g.tail && !g.p95} /> : null}
        <Pill className="dts-hop" x={fastX} y={BASE - Math.max(3, s.fast * PER_REQUEST) - 18} en={`${s.fast} × ${FAST_MS} ms`} bn={`${s.fast}টা · ${FAST_MS} ms`} tone="green" />
        {s.slow > 0 ? <Pill className="dts-hop" x={slowX} y={BASE - Math.max(3, s.slow * PER_REQUEST) - 18} en={`${s.slow} × ${SLOW_MS} ms`} bn={`${s.slow}টা · ${SLOW_MS} ms`} /> : null}
        {g.tail && s.slow > 0 ? <Pill className="dts-hop" x={slowX} y={BASE - Math.max(3, s.slow * PER_REQUEST) - 52} en={`${s.slow} users wait 3 s`} bn={`${s.slow} জন 3 s অপেক্ষায়`} /> : null}

        <text x="400" y="400" textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="response time → slower" bn="সাড়ার সময় → ধীর" />
        </text>

        {shown.map((m) => (
          <g key={`line-${m.key}`}>
            <line x1={xOf(m.ms)} y1={382} x2={xOf(m.ms)} y2={m.row} stroke={m.colour} strokeWidth="2" strokeDasharray="4 4" />
            <circle cx={xOf(m.ms)} cy={382} r="5" fill={m.colour} stroke="#fffaf2" strokeWidth="1.5" />
          </g>
        ))}
        {shown.map((m) => (
          <Pill key={`pill-${m.key}`} x={clampX(xOf(m.ms))} y={m.row} en={m.en} bn={m.bn} />
        ))}
        {g.tail && g.average ? <Pill className="dts-hop" x={430} y={ROW.avg} en="avg looks fine" bn="গড় ঠিকই দেখায়" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en={`Slow requests: ${s.slow} of ${TOTAL}`} bn={`ধীর অনুরোধ: ${s.slow} / ${TOTAL}`} />
          </span>
          <input
            type="range"
            min={MIN_SLOW}
            max={MAX_SLOW}
            step={1}
            value={slow}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampSlow(Number(e.target.value));
              setSlow(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
