"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DAILY_LIMIT,
  EXAMPLE_PLANNED,
  effectiveRun,
  plannedSoFar,
  remaining,
  runPasses,
  sentSoFar,
  sentToday,
  showThresholds,
  showVerdict,
  skippedSoFar,
  skippedTotal,
  thresholdPasses,
  timeAt,
  usedBefore,
  vusAt,
  vusNow,
  type Run,
  type ThresholdId,
} from "@/lib/visuals/case-k6-playwright";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const K6 = { x: 110, y: 345 };
const CUSTOMER = { x: 330, y: 345 };
const VERDICT = { x: 690, y: 345 };
const CW = 50;

const px = (t: number): number => 100 + t * 10;
const py = (v: number): number => Math.round((180 - v * 11) * 100) / 100;

const THRESHOLD_PILLS: Record<ThresholdId, { en: string; bn: string }> = {
  checks: { en: "checks rate = 1", bn: "চেক rate = 1" },
  failed: { en: "failed rate = 0", bn: "ব্যর্থ rate = 0" },
  duration: { en: "max < 60000 ms", bn: "সর্বোচ্চ < 60000 ms" },
  skipped: { en: "skipped count = 0", bn: "স্কিপ count = 0" },
};
const THRESHOLD_ORDER: readonly ThresholdId[] = ["checks", "failed", "duration", "skipped"];

/** A k6 run on a time axis, a customer with a daily quota, and the threshold verdict. */
export function CaseK6PlaywrightStage({ step, reduced, onLive }: StageProps) {
  const [chosen, setChosen] = useState<Run>(1);
  const run = effectiveRun(step, chosen);
  const t = timeAt(step);
  const vus = vusNow(step);
  const planned = plannedSoFar(step);
  const used = usedBefore(run);
  const sent = sentSoFar(step, run);
  const today = sentToday(step, run);
  const skipped = skippedSoFar(step, run);
  const ramping = step >= 1 && step <= 3;
  const thresholds = showThresholds(step);
  const verdict = showVerdict(step);
  const passes = runPasses(run);
  const locked = step >= 6;

  const label = useBn("A k6 run with a daily limit of sends", "দৈনিক send সীমা সহ একটা k6 রান");
  const group = useBn("Run on the same UTC day", "একই UTC দিনের রান");
  const run1 = useBn("Run 1", "রান 1");
  const run2 = useBn("Run 2", "রান 2");

  const times = [0, 30, 50, 60].filter((s) => s < t);
  const progress = [...times, t].map((s) => `${px(s)},${py(vusAt(s))}`).join(" ");
  const full = [0, 30, 50, 60].map((s) => `${px(s)},${py(vusAt(s))}`).join(" ");
  const marker: readonly [number, number] = [px(t), py(vusAt(t))];

  const a: readonly [number, number] = [K6.x + 70, K6.y + 6];
  const b: readonly [number, number] = [CUSTOMER.x - 70, CUSTOMER.y + 6];
  const forward = linkPath(a, b);
  const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09 * 0.5];

  const cubeBottom = CUSTOMER.y + CW * 1.155;
  const pips = Array.from({ length: DAILY_LIMIT }, (_, i) => i);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        <rect x={72} y={30} width={660} height={190} rx={14} fill="#1d1b18" opacity={0.18} transform="translate(3 4)" />
        <rect x={70} y={26} width={660} height={190} rx={14} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        <path d="M100 180H700M100 180V50" stroke="#46413b" strokeWidth={1.5} fill="none" />
        {[30, 50].map((s) => (
          <path key={s} d={`M${px(s)} 180V60`} stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 5" />
        ))}
        {[0, 30, 50, 60].map((s) => (
          <text key={s} x={px(s)} y={199} textAnchor="middle" fontSize={11} fontWeight={600} fill="#46413b">
            <SvgT en={`${s} s`} bn={`${s} s`} />
          </text>
        ))}
        <polygon points={`${full} 700,180 100,180`} fill="#dfeccb" fillOpacity={0.4} />
        <polyline points={full} fill="none" stroke="#c6bbac" strokeWidth={2} strokeDasharray="5 6" strokeLinejoin="round" />
        <polyline points={progress} fill="none" stroke="#d0683a" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={marker[0]} cy={marker[1]} r={7} fill="#fffaf2" stroke="#d0683a" strokeWidth={3} />
        <Pill x={160} y={50} en="VUs over time" bn="VU সময় ধরে" />
        <Pill x={372} y={124} en="3 VUs" bn="3 VU" />
        <Pill x={600} y={46} en="10 VUs" bn="10 VU" />

        <Tile x={K6.x} y={K6.y + CW * 0.75 + 4} w={CW * 1.55} active={ramping} />
        <Tile x={CUSTOMER.x} y={CUSTOMER.y + CW * 0.75 + 4} w={CW * 1.55} active={ramping} />
        <Tile x={VERDICT.x} y={VERDICT.y + CW * 0.75 + 4} w={CW * 1.55} active={verdict} />

        <Link id="k6-link-send" from={a} to={b} state={ramping ? "request" : "idle"} />
        {!reduced && ramping ? <Traveller path={forward} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={mid[0]} y={mid[1] + 6} en={`${vus} VUs`} bn={`${vus} VU`} />

        <IsoCube x={K6.x} y={K6.y} w={CW} tone="blue" icon="level" active={ramping} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en="load test" bn="লোড টেস্ট" />]} />
        <Pill className="dts-hop" x={K6.x} y={K6.y + CW * 1.155 + 24} en={`skipped ${skipped}`} bn={`স্কিপ ${skipped}`} tone={skipped === 0 ? "green" : "paper"} />

        <IsoCube x={CUSTOMER.x} y={CUSTOMER.y} w={CW} tone="yellow" icon="user" active={ramping} lines={[<SvgT key="a" en="Customer" bn="গ্রাহক" />, <SvgT key="b" en={`${today} / ${DAILY_LIMIT}`} bn={`${today} / ${DAILY_LIMIT}`} />]} />
        {step === 0 || step === 6 ? (
          <Pill className="dts-hop" x={CUSTOMER.x} y={CUSTOMER.y - CW * 1.155 - 20} en={`left ${remaining(run)} · planned ${EXAMPLE_PLANNED}`} bn={`বাকি ${remaining(run)} · plan ${EXAMPLE_PLANNED}`} tone="green" />
        ) : (
          <Pill className="dts-hop" x={CUSTOMER.x} y={CUSTOMER.y - CW * 1.155 - 20} en={`${sent} sent · ${planned} tried`} bn={`${sent} পাঠানো · ${planned} চেষ্টা`} />
        )}
        <Pill className="dts-hop" x={CUSTOMER.x} y={cubeBottom + 22} en={`sent today ${today}/${DAILY_LIMIT}`} bn={`আজ পাঠানো ${today}/${DAILY_LIMIT}`} tone={today >= DAILY_LIMIT ? "paper" : "green"} />
        {pips.map((i) => (
          <rect key={i} x={CUSTOMER.x - 75 + i * 15} y={cubeBottom + 46} width={12} height={12} rx={3} fill={i < used ? "#c6bbac" : i < used + sent ? "#d0683a" : "#fffaf2"} stroke="#46413b" strokeWidth={1.5} />
        ))}

        {thresholds
          ? THRESHOLD_ORDER.map((id, i) => {
              const ok = thresholdPasses(id, run);
              return <Pill key={id} className="dts-hop" x={520} y={285 + i * 34} en={`${ok ? "✓" : "✗"} ${THRESHOLD_PILLS[id].en}`} bn={`${ok ? "✓" : "✗"} ${THRESHOLD_PILLS[id].bn}`} tone={ok ? "green" : "paper"} />;
            })
          : null}

        <IsoCube
          x={VERDICT.x}
          y={VERDICT.y}
          w={CW}
          tone={verdict ? (passes ? "green" : "yellow") : "violet"}
          icon={verdict && passes ? "tick" : undefined}
          active={verdict}
          dim={!thresholds}
          lines={[<SvgT key="a" en="Verdict" bn="ফলাফল" />, verdict ? (passes ? <SvgT key="b" en="passed" bn="পাস" /> : <SvgT key="b" en="failed" bn="ব্যর্থ" />) : <SvgT key="b" en="…" bn="…" />]}
        />
        {verdict && !passes ? <path d={`M${VERDICT.x - 9} ${VERDICT.y - 27}L${VERDICT.x + 9} ${VERDICT.y - 9}M${VERDICT.x + 9} ${VERDICT.y - 27}L${VERDICT.x - 9} ${VERDICT.y - 9}`} stroke="#d0683a" strokeWidth={4} strokeLinecap="round" fill="none" /> : null}
        {verdict ? (
          <Pill className="dts-hop" x={VERDICT.x} y={VERDICT.y + CW * 1.155 + 24} en={passes ? "run passes" : "exit code ≠ 0"} bn={passes ? "রান পাস" : "exit code শূন্য নয়"} tone={passes ? "green" : "paper"} />
        ) : null}
        {verdict && !passes ? <Pill className="dts-hop" x={VERDICT.x} y={VERDICT.y - CW * 1.155 - 20} en={`send_skipped ${skippedTotal(run)}`} bn={`স্কিপ ${skippedTotal(run)}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={run === 1} aria-label={run1} disabled={locked} onClick={() => { setChosen(1); onLive(1); }}>
          <T en="Run 1" bn="রান 1" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={run === 2} aria-label={run2} disabled={locked} onClick={() => { setChosen(2); onLive(2); }}>
          <T en="Run 2 (same day)" bn="রান 2 (একই দিন)" />
        </button>
      </div>
    </div>
  );
}
