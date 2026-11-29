"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { counts, DEFAULT_TOP, fmtMs, ISOLATION, LAYER_IDS, layerSum, MAX_TOP, MIN_TOP, STEP_TOP, totalMs, type LayerId } from "@/lib/visuals/fundamentals-levels";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const CX = 300;
const LAYER_Y: Record<LayerId, number> = { unit: 350, integration: 245, e2e: 140 };
const LAYER_TONE: Record<LayerId, Tone> = { unit: "green", integration: "yellow", e2e: "blue" };
const LAYER_NAME: Record<LayerId, Text> = {
  unit: { en: "Unit", bn: "ইউনিট (unit)" },
  integration: { en: "Integration", bn: "ইন্টিগ্রেশন" },
  e2e: { en: "End to end", bn: "এন্ড টু এন্ড" },
};
const ISO_TEXT: Record<"high" | "mid" | "low", Text> = {
  high: { en: "isolation: high", bn: "আইসোলেশন: বেশি" },
  mid: { en: "isolation: mid", bn: "আইসোলেশন: মাঝারি" },
  low: { en: "isolation: low", bn: "আইসোলেশন: কম" },
};
const CLOCK = { x: 700, y: 235, w: 50 };
const END_DY: Record<LayerId, number> = { unit: 22, integration: 0, e2e: -22 };
const SLAB_THICK = 20;

/** Half width of a slab: the wider the slab, the more tests the layer has. */
function halfWidth(count: number): number {
  return 34 + count * 1.5;
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** A flat isometric slab; its width shows the number of tests. */
function Slab({ x, y, hw, tone, active, dim, count }: { x: number; y: number; hw: number; tone: Tone; active: boolean; dim: boolean; count: string | null }) {
  const hh = r2(hw * 0.3);
  const top = `${x},${y - hh} ${x + hw},${y} ${x},${y + hh} ${x - hw},${y}`;
  const left = `${x - hw},${y} ${x},${y + hh} ${x},${y + hh + SLAB_THICK} ${x - hw},${y + SLAB_THICK}`;
  const right = `${x},${y + hh} ${x + hw},${y} ${x + hw},${y + SLAB_THICK} ${x},${y + hh + SLAB_THICK}`;
  const sw = active ? 3.2 : 2.2;
  return (
    <g opacity={dim ? 0.45 : 1}>
      <polygon points={top} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={left} fill="#503c23" fillOpacity="0.16" stroke="#46413b" strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={right} fill="#503c23" fillOpacity="0.28" stroke="#46413b" strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={top} fill={`url(#dts-${tone})`} stroke="#46413b" strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={top} fill="#ffffff" opacity="0.3" />
      {count ? (
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
          {count}
        </text>
      ) : null}
    </g>
  );
}

/** A test suite as three slabs, with a slider that moves tests between the top and the bottom layer. */
export function FundamentalsLevelsStage({ step, reduced, onLive }: StageProps) {
  const [top, setTop] = useState(DEFAULT_TOP);
  const c = counts(top);
  const running = step >= 3;
  const label = useBn("The test pyramid: tests per layer and the run time of the suite", "টেস্ট পিরামিড: লেয়ার প্রতি টেস্ট আর স্যুটের রান সময়");
  const sliderGroup = useBn("Tests at the top layer", "উপরের লেয়ারে টেস্ট");
  const sliderName = useBn("Share of the 100 tests at the top layer", "১০০ টেস্টের কতগুলো উপরের লেয়ারে");

  const shown = (id: LayerId): boolean => (id === "unit" ? step >= 1 : id === "e2e" ? step >= 2 : step >= 2);
  const activeLayer: LayerId | null = step === 1 ? "unit" : step === 2 ? "e2e" : null;

  const links = LAYER_IDS.map((id) => {
    const y = LAYER_Y[id];
    const a: readonly [number, number] = [r2(CX + halfWidth(c[id]) + 6), y];
    const b: readonly [number, number] = [CLOCK.x - CLOCK.w - 8, CLOCK.y + END_DY[id]];
    const mid: readonly [number, number] = [r2((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
    return { id, a, b, mid, path: linkPath(a, b) };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CX} y={375} w={190} />
        <Tile x={CLOCK.x} y={CLOCK.y + 38} w={78} active={running} />

        {links.map((l) => {
          const on = running;
          return (
            <g key={l.id}>
              <Link id={`levels-link-${l.id}`} from={l.a} to={l.b} state={on ? "request" : "idle"} />
              {on && !reduced ? <Traveller path={l.path} colour="#d0683a" /> : null}
              {on ? <Pill className="dts-hop" x={l.mid[0]} y={l.mid[1]} en={layerSum(l.id, top)} bn={layerSum(l.id, top)} tone={l.id === "e2e" && top >= 40 ? "paper" : "green"} /> : null}
            </g>
          );
        })}

        {LAYER_IDS.map((id) => (
          <g key={id}>
            <Slab x={CX} y={LAYER_Y[id]} hw={halfWidth(c[id])} tone={LAYER_TONE[id]} active={activeLayer === id} dim={!shown(id) && step >= 1} count={shown(id) || step === 0 ? `${c[id]}` : null} />
            <Pill x={72} y={LAYER_Y[id] - 12} en={LAYER_NAME[id].en} bn={LAYER_NAME[id].bn} tone={activeLayer === id ? "green" : "paper"} />
            {shown(id) ? <Pill className="dts-hop" x={72} y={LAYER_Y[id] + 18} en={ISO_TEXT[ISOLATION[id]].en} bn={ISO_TEXT[ISOLATION[id]].bn} /> : null}
          </g>
        ))}

        <IsoCube x={CLOCK.x} y={CLOCK.y} w={CLOCK.w} tone="yellow" icon="clock" active={running} dim={!running} lines={[<SvgT key="a" en="Run" bn="রান" />, <SvgT key="b" en="time" bn="সময়" />]} />
        {running ? <Pill className="dts-hop" x={CLOCK.x} y={CLOCK.y + 100} en={fmtMs(totalMs(top))} bn={fmtMs(totalMs(top))} tone={top <= 20 ? "green" : "paper"} /> : null}
        {running ? <Pill className="dts-hop" x={CLOCK.x} y={CLOCK.y - 90} en="always 100 tests" bn="সবসময় ১০০ টেস্ট" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={CX} y={52} en="one suite, three layers" bn="একটা স্যুট, তিন লেয়ার" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label>
          <T en="Tests at the top" bn="উপরে টেস্ট" /> <strong>{top}</strong>
          <input
            type="range"
            min={MIN_TOP}
            max={MAX_TOP}
            step={STEP_TOP}
            value={top}
            aria-label={sliderName}
            onChange={(e) => {
              const v = Number(e.target.value);
              setTop(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
