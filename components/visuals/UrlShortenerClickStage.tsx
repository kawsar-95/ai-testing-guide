"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  activeLinks,
  clampHit,
  codeSpace,
  DEFAULT_HIT,
  EXAMPLE_CODE,
  flows,
  fmtRate,
  linkRates,
  linksShown,
  MAX_HIT,
  MIN_HIT,
  movingLinks,
  READS_PER_S,
  reachedLayers,
  RATIO,
  RECORD_KB,
  returning,
  TTL_SECONDS,
} from "@/lib/visuals/url-shortener-click";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const LAPTOP = { x: 90, y: 390 };
const PLACES: readonly Place[] = [
  { x: 235, y: 250, w: 52, tone: "blue", icon: "globe", face: [{ en: "CDN", bn: "CDN" }, { en: "copies", bn: "কপি" }] },
  { x: 430, y: 130, w: 52, tone: "violet", icon: "server", face: [{ en: "Proxy", bn: "প্রক্সি" }, { en: "copies", bn: "কপি" }] },
  { x: 590, y: 250, w: 52, tone: "yellow", icon: "server", face: [{ en: "Cache", bn: "ক্যাশ" }, { en: "popular", bn: "জনপ্রিয়" }] },
  { x: 700, y: 400, w: 52, tone: "green", icon: "db", face: [{ en: "Database", bn: "ডেটাবেস" }, { en: "records", bn: "রেকর্ড" }] },
];
const LAPTOP_CENTRE: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
const R = 62;

/** Where a link starts or ends: on the edge of a shape, toward another point. */
function edge(from: readonly [number, number], toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * R) * 100) / 100, Math.round((from[1] + (dy / len) * R) * 100) / 100];
}

const CENTRES: readonly (readonly [number, number])[] = [LAPTOP_CENTRE, ...PLACES.map((p) => [p.x, p.y] as const)];
/** The four read links: laptop to CDN, CDN to proxy, proxy to cache, cache to database. */
const LINKS = [0, 1, 2, 3].map((i) => {
  const a = edge(CENTRES[i], CENTRES[i + 1]);
  const b = edge(CENTRES[i + 1], CENTRES[i]);
  const mid: readonly [number, number] = [Math.round(((a[0] + b[0]) / 2) * 100) / 100, Math.round(((a[1] + b[1]) / 2) * 100) / 100];
  return { a, b, mid, path: linkPath(a, b, 0) };
});
const WRITE_A: readonly [number, number] = [178, 410];
const WRITE_B: readonly [number, number] = [640, 410];

/** The click path: a laptop, three layers of copies, and the database. Move the hit rate to see the database calm down. */
export function UrlShortenerClickStage({ step, reduced, onLive }: StageProps) {
  const [hit, setHit] = useState(DEFAULT_HIT);
  const f = flows(hit);
  const rates = linkRates(hit);
  const reached = reachedLayers(step);
  const shown = linksShown(step);
  const crossed = activeLinks(step);
  const moving = movingLinks(step);
  const back = returning(step);
  const answers = [f.cdn.answers, f.proxy.answers, f.cache.answers];

  const label = useBn(
    `Click path: CDN, proxy, cache, database. ${fmtRate(f.db)} of ${fmtRate(READS_PER_S)} reads a second reach the database`,
    `ক্লিকের পথ: CDN, প্রক্সি, ক্যাশ, ডেটাবেস। প্রতি সেকেন্ডে ${fmtRate(READS_PER_S)} রিডের মধ্যে ${fmtRate(f.db)} ডেটাবেসে পৌঁছায়`,
  );
  const group = useBn("Hit rate", "হিট রেট");
  const sliderLabel = useBn("Cache hit rate in percent", "ক্যাশ হিট রেট, শতাংশে");

  const dbActive = step === 1 || step === 5;
  const isActive = (i: number): boolean => ((step === 2 || step === 3) && i === 0) || (step === 4 && (i === 1 || i === 2)) || (i === 3 && dbActive);
  const isDim = (i: number): boolean => (i === 3 ? step < 1 || (step >= 2 && step < 5) : i >= reached || (step === 7 && i === 2));

  function note(i: number): { en: string; bn: string } | null {
    if (i === 3) {
      if (step === 1) return { en: `record ≈ ${RECORD_KB} KB`, bn: `রেকর্ড ≈ ${RECORD_KB} KB` };
      return step >= 5 ? { en: `sees ${fmtRate(f.db)}/s`, bn: `দেখে ${fmtRate(f.db)}/s` } : null;
    }
    if (step === 6 && i < 2) return { en: "public copy", bn: "public কপি" };
    if (step === 7 && i === 2) return { en: "entry expired", bn: "এন্ট্রি শেষ" };
    if (step >= 3 && i === 0) return { en: `answers ${fmtRate(answers[0])}/s`, bn: `উত্তর ${fmtRate(answers[0])}/s` };
    if (step >= 4 && i > 0) return { en: `answers ${fmtRate(answers[i])}/s`, bn: `উত্তর ${fmtRate(answers[i])}/s` };
    return null;
  }

  const slotMain: { en: string; bn: string; green?: boolean } | null =
    step === 0
      ? { en: `62^7 = ${(codeSpace() / 1e12).toFixed(1)} trillion codes`, bn: `62^7 = ${(codeSpace() / 1e12).toFixed(1)} ট্রিলিয়ন কোড` }
      : step === 1
        ? { en: `${EXAMPLE_CODE} → long URL`, bn: `${EXAMPLE_CODE} → লং URL` }
        : step === 2
          ? { en: `${RATIO.reads} reads for each write`, bn: `প্রতি লেখায় ${RATIO.reads}টা পড়া` }
          : step === 5
            ? { en: `misses: ${100 - f.hit}% of reads`, bn: `মিস: ${100 - f.hit}% রিড` }
            : step === 6
              ? { en: "301 → long URL", bn: "301 → লং URL", green: true }
              : step === 7
                ? { en: `TTL ${TTL_SECONDS} s = 1 day`, bn: `TTL ${TTL_SECONDS} s = 1 দিন` }
                : null;
  const slotSub: { en: string; bn: string } | null =
    step === 1 ? { en: `${RATIO.writes} write : ${RATIO.reads} reads`, bn: `${RATIO.writes} লেখা : ${RATIO.reads} পড়া` } : step === 7 ? { en: "next click → database", bn: "পরের ক্লিক → ডেটাবেস" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 2} />
        {PLACES.map((p, i) => (
          <Tile key={i} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={isActive(i)} />
        ))}

        {/* The write path, once: a code and its long URL go to the database. */}
        {step === 1 ? (
          <g>
            <Link id="usc-link-write" from={WRITE_A} to={WRITE_B} state="request" bend={0} />
            {!reduced ? <Traveller path={linkPath(WRITE_A, WRITE_B, 0)} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={409} y={384} en="write" bn="লেখা" />
          </g>
        ) : null}

        {/* The read path. The wide band under each link shows how many reads a second it carries. */}
        {LINKS.map((l, i) => {
          if (i >= shown) return null;
          const crossedNow = i < crossed;
          const state = !crossedNow ? "idle" : back ? "response" : "request";
          const band = Math.round((4 + (18 * rates[i]) / READS_PER_S) * 100) / 100;
          return (
            <g key={i}>
              <line x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} stroke={back ? "#4f9a58" : "#d0683a"} strokeOpacity={0.22} strokeWidth={band} strokeLinecap="round" />
              <Link id={`usc-link-${i}`} from={l.a} to={l.b} state={state} bend={0} />
              {!reduced && moving.includes(i) ? <Traveller path={l.path} reverse={back} colour={back ? "#4f9a58" : "#d0683a"} /> : null}
              <Pill className="dts-hop" x={l.mid[0]} y={l.mid[1]} en={`${fmtRate(rates[i])}/s`} bn={`${fmtRate(rates[i])}/s`} />
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 88} en="you · browser" bn="আপনি · ব্রাউজার" tone="green" />
        <Pill className="dts-hop" x={72} y={283} en={EXAMPLE_CODE} bn={EXAMPLE_CODE} tone="green" />

        {PLACES.map((p, i) => {
          const text = note(i);
          const nx = i === 2 ? p.x + p.w + 62 : p.x;
          const ny = i === 2 ? p.y : i === 3 ? p.y + p.w * 1.155 + 18 : p.y - p.w * 1.155 - 18;
          return (
            <g key={i}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={isActive(i)} dim={isDim(i)} lines={p.face.map((t) => <SvgT key={t.en} en={t.en} bn={t.bn} />)} />
              {text ? <Pill className="dts-hop" x={nx} y={ny} en={text.en} bn={text.bn} tone={i === 3 && step >= 5 ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {slotMain ? <Pill className="dts-hop" x={400} y={445} en={slotMain.en} bn={slotMain.bn} tone={slotMain.green ? "green" : "paper"} /> : null}
        {slotSub ? <Pill className="dts-hop" x={400} y={475} en={slotSub.en} bn={slotSub.bn} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <T en="Hit rate" bn="হিট রেট" />
          <input
            type="range"
            min={MIN_HIT}
            max={MAX_HIT}
            step={1}
            value={hit}
            aria-label={sliderLabel}
            aria-valuetext={`${hit}%`}
            onChange={(e) => {
              const v = clampHit(Number(e.target.value));
              setHit(v);
              onLive(v);
            }}
          />
          <span>{hit}%</span>
        </label>
      </div>
    </div>
  );
}
