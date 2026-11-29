"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_LIMIT_MS,
  MAX_LIMIT_MS,
  MEASURED_P95_MS,
  MIN_LIMIT_MS,
  SMOKE_SECONDS,
  SMOKE_VUS,
  buildStatus,
  clampLimit,
  exitCodeAt,
  k6Installed,
  passes,
  reportKept,
} from "@/lib/visuals/k6-in-ci";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 300 };
const ACTIONS = { x: 300, y: 200, w: 52 };
const K6 = { x: 520, y: 200, w: 52 };
const APP = { x: 700, y: 330, w: 50 };

/** A wide status badge: grey while pending, green on pass, red on fail. */
function Badge({ x, y, en, bn, state }: { x: number; y: number; en: string; bn: string; state: "pending" | "pass" | "fail" }) {
  const fill = state === "pass" ? "#cfe3b2" : state === "fail" ? "#d0683a" : "#efe7d9";
  const ink = state === "fail" ? "#fffaf2" : "#1d1b18";
  return (
    <g className="dts-hop">
      <rect x={x - 90 + 2} y={y - 20 + 3} width={180} height={40} rx={20} fill="#1d1b18" />
      <rect x={x - 90} y={y - 20} width={180} height={40} rx={20} fill={fill} stroke="#1d1b18" strokeWidth={2} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={ink}>
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The pipeline of one pull request, with a slider for the p(95) limit. */
export function K6InCiStage({ step, reduced, onLive }: StageProps) {
  const [limit, setLimit] = useState(DEFAULT_LIMIT_MS);
  const ok = passes(limit);
  const status = buildStatus(step, limit);
  const code = exitCodeAt(step, limit);
  const installed = k6Installed(step);
  const kept = reportKept(step);
  const judged = step >= 3;
  const ran = step >= 2;

  const label = useBn(
    `A pull request runs k6 in CI: measured p(95) ${MEASURED_P95_MS} ms, limit ${limit} ms`,
    `pull request CI-তে k6 চালায়: মাপা p(95) ${MEASURED_P95_MS} ms, সীমা ${limit} ms`,
  );
  const group = useBn("p(95) limit", "p(95) সীমা");
  const sliderLabel = useBn("p(95) limit in ms", "p(95) সীমা, ms-এ");

  const k6Tone: Tone = judged ? (ok ? "green" : "yellow") : "violet";

  const a1 = [182, 282] as const;
  const b1 = [ACTIONS.x - ACTIONS.w - 8, ACTIONS.y + 20] as const;
  const a2 = [ACTIONS.x + ACTIONS.w + 8, ACTIONS.y] as const;
  const b2 = [K6.x - K6.w - 8, K6.y] as const;
  const a3 = [K6.x + K6.w + 8, K6.y + 15] as const;
  const b3 = [APP.x - APP.w - 8, APP.y - 20] as const;
  const p1 = linkPath(a1, b1);
  const p2 = linkPath(a2, b2, 0);
  const p3 = linkPath(a3, b3);
  const resultColour = ok ? "#4f9a58" : "#d0683a";

  const state1 = step === 0 ? "request" : "idle";
  const state2 = step === 1 ? "request" : step >= 2 ? "response" : "idle";
  const state3 = step === 2 ? "request" : judged ? (ok ? "response" : "request") : "idle";

  const statusEn = status === "pending" ? "build: pending" : status === "pass" ? "build: green ✓" : "build: red ✗";
  const statusBn = status === "pending" ? "বিল্ড: অপেক্ষায়" : status === "pass" ? "বিল্ড: সবুজ ✓" : "বিল্ড: লাল ✗";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={ACTIONS.x} y={ACTIONS.y + ACTIONS.w * 0.75} w={ACTIONS.w * 1.55} active={step === 0 || step === 1} />
        <Tile x={K6.x} y={K6.y + K6.w * 0.75} w={K6.w * 1.55} active={step === 2 || judged} />
        <Tile x={APP.x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={step === 2} />

        <Link id="k6ci-link-pr" from={a1} to={b1} state={state1} />
        <Link id="k6ci-link-run" from={a2} to={b2} state={state2} bend={0} />
        <Link id="k6ci-link-app" from={a3} to={b3} state={state3} />
        {!reduced && step === 0 ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={p2} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={p3} colour="#d0683a" /> : null}
        {!reduced && judged ? <Traveller path={p3} reverse colour={resultColour} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={410} y={172} en="setup → run" bn="সেটআপ → রান" /> : null}
        {ran ? <Pill className="dts-hop" x={640} y={250} en={`${SMOKE_VUS} VU · ${SMOKE_SECONDS} s`} bn={`${SMOKE_VUS} VU · ${SMOKE_SECONDS} s`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="pull request" bn="পুল রিকোয়েস্ট" tone="green" />

        <IsoCube x={ACTIONS.x} y={ACTIONS.y} w={ACTIONS.w} tone="blue" icon="steps" active={step <= 1} lines={[<SvgT key="a" en="GitHub" bn="GitHub" />, <SvgT key="b" en="Actions" bn="অ্যাকশনস" />]} />
        <Pill className="dts-hop" x={ACTIONS.x} y={ACTIONS.y - ACTIONS.w * 1.155 - 18} en="on: pull_request" bn="on: pull_request" />
        {step >= 1 ? <Pill className="dts-hop" x={ACTIONS.x} y={ACTIONS.y + ACTIONS.w * 1.155 + 22} en={step === 1 ? "setup-k6-action" : "run-k6-action"} bn={step === 1 ? "setup-k6-action" : "run-k6-action"} /> : null}

        <IsoCube x={K6.x} y={K6.y} w={K6.w} tone={k6Tone} icon="level" dim={!installed} active={step === 2 || judged} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en={installed ? "installed" : "not yet"} bn={installed ? "ইনস্টল হয়েছে" : "এখনো না"} />]} />
        {ran ? (
          <Pill className="dts-hop" x={K6.x} y={K6.y - K6.w * 1.155 - 18} en={`p(95) ${MEASURED_P95_MS} ms ${judged ? (ok ? "<" : "≥") : "vs"} ${limit}`} bn={`p(95) ${MEASURED_P95_MS} ms ${judged ? (ok ? "<" : "≥") : "বনাম"} ${limit}`} tone={judged && ok ? "green" : "paper"} />
        ) : null}
        {kept ? <Pill className="dts-hop" x={K6.x - 20} y={K6.y + K6.w * 1.155 + 22} en="report.html kept" bn="রিপোর্ট রাখা হলো" tone="green" /> : null}

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="yellow" icon="db" dim={step < 2} active={step === 2} lines={[<SvgT key="a" en="Target" bn="টার্গেট" />, <SvgT key="b" en="app" bn="অ্যাপ" />]} />
        <Pill className="dts-hop" x={APP.x} y={APP.y + APP.w * 1.155 + 22} en="test environment" bn="টেস্ট এনভায়রনমেন্ট" />

        <Badge x={290} y={460} en={statusEn} bn={statusBn} state={status} />
        {code !== null ? <Badge x={510} y={460} en={`exit code ${code}`} bn={`এক্সিট কোড ${code}`} state={code === 0 ? "pass" : "fail"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en="p(95) limit" bn="p(95) সীমা" />: <strong>{limit} ms</strong>
          </span>
          <input
            type="range"
            min={MIN_LIMIT_MS}
            max={MAX_LIMIT_MS}
            step={1}
            value={limit}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampLimit(Number(e.target.value));
              setLimit(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
