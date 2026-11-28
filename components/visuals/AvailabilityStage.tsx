"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DAY_MINUTES,
  DEFAULT_NINES,
  MONTH_MINUTES,
  NINES_PPM,
  REGION_PPM,
  YEAR_MINUTES,
  creditPercent,
  downtimeMinutes,
  durationText,
  logBarLength,
  percentText,
  sceneFor,
} from "@/lib/visuals/availability";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BAR_X = 290;
const BAR_W = 420;
const CUBE = { x: 110, y: 230, w: 58 };
const TIERS = [
  { credit: 0, label: "≥ 99.99 %" },
  { credit: 10, label: "< 99.99 %, ≥ 99.0 %" },
  { credit: 30, label: "< 99.0 %, ≥ 95.0 %" },
  { credit: 100, label: "< 95.0 %" },
] as const;
const PERIODS = [
  { en: "Year", bn: "বছর", m: YEAR_MINUTES },
  { en: "Month", bn: "মাস", m: MONTH_MINUTES },
  { en: "Day", bn: "দিন", m: DAY_MINUTES },
] as const;

/** The board of bars, the service cube, and the slider of the availability visual. */
export function AvailabilityStage({ step, reduced, onLive }: StageProps) {
  const [index, setIndex] = useState(DEFAULT_NINES);
  const scene = sceneFor(step, index);
  const ppm = NINES_PPM[index] ?? NINES_PPM[DEFAULT_NINES]!;
  const transition = reduced ? undefined : "width 340ms cubic-bezier(.2,.7,.2,1)";
  const period = scene.period === "year" ? YEAR_MINUTES : MONTH_MINUTES;
  const ladder = step === 2;
  const tiers = step === 5;
  const label = useBn("Uptime bars and the service that they describe", "আপটাইমের বার ও যে সার্ভিসকে তারা বোঝায়");
  const sliderGroup = useBn("Target availability", "টার্গেট অ্যাভেইলেবিলিটি");
  const sliderLabel = useBn("Target availability, from 99 to 99.999 percent", "টার্গেট অ্যাভেইলেবিলিটি, 99 থেকে 99.999 শতাংশ");
  const valueText = useBn(`${percentText(ppm)} percent`, `${percentText(ppm)} শতাংশ`);

  const first = scene.bars[0]!;
  const cubeNote = tiers ? { en: `${creditPercent(ppm)} % credit`, bn: `${creditPercent(ppm)} % ক্রেডিট` } : { en: `${percentText(first.ppm)} % up`, bn: `${percentText(first.ppm)} % চালু` };
  const from: readonly [number, number] = [CUBE.x + CUBE.w + 8, CUBE.y];
  const to: readonly [number, number] = [BAR_X - 30, CUBE.y];
  const rows = scene.bars.length === 1 ? [215] : scene.bars.length === 2 ? [190, 280] : [160, 222, 284, 346];
  const barLabel = (i: number): { en: string; bn: string } => {
    const bar = scene.bars[i]!;
    const pct = `${percentText(bar.ppm)} %`;
    if (bar.label === "1") return { en: `1 instance · ${pct}`, bn: `1 ইনস্ট্যান্স · ${pct}` };
    if (bar.label === "2+") return { en: `2+ zones · ${pct}`, bn: `2+ জোন · ${pct}` };
    return { en: pct, bn: pct };
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 480" fontFamily="inherit">
        <IsoDefs />
        <Tile x={495} y={250} w={290} />
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active={!tiers} />

        <Link id="availability-link" from={from} to={to} state="response" />
        {!reduced ? <Traveller path={linkPath(from, to)} colour="#4f9a58" /> : null}

        <rect x={265 + 2.5} y={104} width={470} height={300} rx={14} fill="#1d1b18" opacity={0.18} />
        <rect x={265} y={100} width={470} height={300} rx={14} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />

        {ladder
          ? NINES_PPM.map((p, i) => {
              const minutes = downtimeMinutes(p, YEAR_MINUTES);
              const len = Math.min(BAR_W, logBarLength(minutes) * 1.5);
              const on = i === index;
              const y = rows[i]!;
              return (
                <g key={p} opacity={on ? 1 : 0.55}>
                  <text x={BAR_X} y={y - 20} fontSize={13} fontWeight={on ? 800 : 500} fill="#1d1b18">{percentText(p)} %</text>
                  <text x={BAR_X + BAR_W} y={y - 20} textAnchor="end" fontSize={13} fontWeight={on ? 800 : 500} fill="#34302b">{durationText(minutes)}</text>
                  <rect x={BAR_X} y={y - 12} width={BAR_W} height={22} rx={6} fill="#ece2d4" />
                  <rect x={BAR_X} y={y - 12} width={len} height={22} rx={6} fill={on ? "#d0683a" : "#b8ad9c"} stroke="#46413b" strokeWidth={on ? 2 : 1} style={{ transition }} />
                </g>
              );
            })
          : tiers
            ? TIERS.map((tier, i) => {
                const on = creditPercent(ppm) === tier.credit;
                const y = 120 + i * 66;
                return (
                  <g key={tier.credit}>
                    <rect x={BAR_X - 10} y={y} width={BAR_W + 20} height={50} rx={10} fill={on ? "#cfe3b2" : "#f4ece0"} stroke={on ? "#4f9a58" : "#c6bbac"} strokeWidth={on ? 3 : 1.5} strokeDasharray={on ? undefined : "5 6"} />
                    <text x={BAR_X + 8} y={y + 30} fontSize={13} fontWeight={on ? 800 : 500} fill={on ? "#1d1b18" : "#34302b"}>{tier.label}</text>
                    <text x={BAR_X + BAR_W - 8} y={y + 30} textAnchor="end" fontSize={14} fontWeight={800} fill="#1d1b18">{tier.credit} %</text>
                  </g>
                );
              })
            : scene.bars.map((bar, i) => {
                const down = Math.max(3, (BAR_W * bar.ppm) / 1_000_000);
                const y = rows[i]!;
                const text = barLabel(i);
                return (
                  <g key={i}>
                    <text x={BAR_X} y={y - 22} fontSize={13} fontWeight={800} fill="#1d1b18"><SvgT en={text.en} bn={text.bn} /></text>
                    <text x={BAR_X + BAR_W} y={y - 22} textAnchor="end" fontSize={13} fontWeight={700} fill="#d0683a">{durationText(downtimeMinutes(bar.ppm, period))}</text>
                    <rect x={BAR_X} y={y - 14} width={BAR_W} height={28} rx={7} fill="#cfe3b2" stroke="#46413b" strokeWidth={2} />
                    <rect x={BAR_X + BAR_W - down} y={y - 14} width={down} height={28} rx={3} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} style={{ transition }} />
                    <text x={BAR_X} y={y + 34} fontSize={12} fill="#34302b"><SvgT en={scene.period === "year" ? "one year" : "one month"} bn={scene.period === "year" ? "এক বছর" : "এক মাস"} /></text>
                  </g>
                );
              })}

        {step === 1
          ? PERIODS.map((p, k) => (
              <Pill key={p.en} className="dts-hop" x={345 + k * 155} y={330} en={`${p.en} · ${durationText(downtimeMinutes(ppm, p.m))}`} bn={`${p.bn} · ${durationText(downtimeMinutes(ppm, p.m))}`} tone={k === 0 ? "green" : "paper"} />
            ))
          : null}
        {step === 3 ? <Pill className="dts-hop" x={500} y={330} en="10 of 10,000 may fail" bn="10,000-এর মধ্যে 10টি ব্যর্থ হতে পারে" tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={500} y={350} en={`${percentText(REGION_PPM)} % across zones`} bn={`জোন জুড়ে ${percentText(REGION_PPM)} %`} /> : null}

        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="green" icon="server" active={!tiers} lines={[<SvgT key="a" en="Quiz" bn="কুইজ" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        <Pill className="dts-hop" x={CUBE.x} y={CUBE.y + CUBE.w * 1.155 + 24} en={cubeNote.en} bn={cubeNote.bn} tone="green" />
      </svg>

      {scene.slider ? (
        <div className="dts-controls" role="group" aria-label={sliderGroup}>
          <label htmlFor="availability-nines" className="m-0 text-sm">
            <T en="Target" bn="টার্গেট" />: <strong>{percentText(ppm)} %</strong>
          </label>
          <input
            id="availability-nines"
            type="range"
            min={0}
            max={NINES_PPM.length - 1}
            step={1}
            value={index}
            onChange={(e) => {
              const next = Number(e.target.value);
              setIndex(next);
              onLive(next);
            }}
            aria-label={sliderLabel}
            aria-valuetext={valueText}
            className="w-full"
          />
          <div className="m-0 flex justify-between text-xs" aria-hidden="true">
            {NINES_PPM.map((p) => (
              <span key={p}>{percentText(p)}</span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
