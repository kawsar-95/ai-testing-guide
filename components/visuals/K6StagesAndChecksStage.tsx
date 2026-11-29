"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  PEAK_VUS,
  SLIDER_STEP,
  THRESHOLD_PERCENT,
  boundaryPoints,
  checksAt,
  formatClock,
  formatNumber,
  iterationsAt,
  passPercent,
  stagesFor,
  thresholdActive,
  thresholdPasses,
  timeFor,
  totalSeconds,
  vusAt,
  verdict,
  visibleEnd,
  visibleStages,
} from "@/lib/visuals/k6-stages-and-checks";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** The chart: time along x (0 to the end of the script), VUs up (0 to 200). */
const PX0 = 88;
const PX1 = 470;
const PY0 = 70;
const PY1 = 260;
const SERVER = { x: 680, y: 170, w: 52 };
const RESULT = { x: 680, y: 420, w: 52 };
const BAR_X = 56;
const BAR_W = 394;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The stage of the "k6 stages and checks" visual: the VU line over time, a server, the checks. */
export function K6StagesAndChecksStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const stages = stagesFor(step);
  const total = totalSeconds(stages);
  const shown = visibleStages(step);
  const end = visibleEnd(step);
  const t = timeFor(step, picked);
  const vus = Math.round(vusAt(stages, t));
  const iters = iterationsAt(stages, t);
  const checks = checksAt(stages, t);
  const allIters = iterationsAt(stages, total);
  const pass = passPercent(step);
  const result = verdict(step);
  const watching = thresholdActive(step);
  const thresholdOk = thresholdPasses(pass);
  const showChecks = step >= 4;

  const xOf = (sec: number) => r2(PX0 + (sec / total) * (PX1 - PX0));
  const yOf = (v: number) => r2(PY1 - (v / PEAK_VUS) * (PY1 - PY0));
  const points = boundaryPoints(stages);
  const visible = points.slice(0, shown + 1);
  const futurePoints = points.slice(shown);
  const line = (list: readonly { t: number; v: number }[]) => list.map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.t)} ${yOf(p.v)}`).join("");
  const dotX = xOf(t);
  const dotY = yOf(vusAt(stages, t));
  const travelled = [...visible.filter((p) => p.t < t), { t, v: vusAt(stages, t) }];
  const area = `${line(visible)}L${xOf(visible[visible.length - 1].t)} ${PY1}L${PX0} ${PY1}Z`;
  const current = (() => {
    let from = 0;
    for (let i = 0; i < shown; i++) {
      if (t <= from + stages[i].seconds) return i;
      from += stages[i].seconds;
    }
    return shown - 1;
  })();

  const a1 = [506, 150] as const;
  const b1 = [616, 150] as const;
  const a2 = [616, 196] as const;
  const b2 = [506, 196] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  const clock = formatClock(t);
  const label = useBn(
    `VU count over time, stage ${current + 1} of ${stages.length}, ${vus} VUs at ${clock}`,
    `সময়ের সাথে VU সংখ্যা, stage ${current + 1} / ${stages.length}, ${clock}-এ ${vus} VU`,
  );
  const group = useBn("Time", "সময়");
  const sliderLabel = useBn("Move along the time of the test", "test-এর সময়ের ওপর চলুন");
  const valueText = useBn(`${clock}, ${vus} VUs`, `${clock}, ${vus} VU`);

  const barFill = allIters > 0 ? r2((BAR_W * iters) / allIters) : 0;
  const passW = r2((BAR_W * pass) / 100);
  const markX = r2(BAR_X + (BAR_W * THRESHOLD_PERCENT) / 100);
  const panelH = step >= 6 ? 164 : step >= 4 ? 118 : 80;
  const resultTone = result === "failed" ? "yellow" : result === "passed" ? "green" : "blue";
  const resultWord = result === "failed" ? { en: "failed", bn: "ব্যর্থ" } : result === "passed" ? { en: "passed", bn: "পাস" } : { en: "running", bn: "চলছে" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* The chart panel. */}
        <rect x={38.5} y={22.5} width={464} height={286} rx={16} fill="#1d1b18" />
        <rect x={36} y={20} width={464} height={286} rx={16} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        {[0, 50, 200].map((v) => (
          <g key={v}>
            <line x1={PX0} x2={PX1} y1={yOf(v)} y2={yOf(v)} stroke="#c6bbac" strokeWidth={1} strokeDasharray={v === 0 ? undefined : "3 5"} />
            <text x={PX0 - 8} y={yOf(v) + 4} textAnchor="end" fontSize={11} fill="#34302b">
              {v}
            </text>
          </g>
        ))}
        <text x={42} y={58} fontSize={11} fontWeight={700} fill="#34302b">
          <SvgT en="VUs" bn="VU" />
        </text>
        {visible.map((p, i) => (
          <g key={i}>
            <line x1={xOf(p.t)} x2={xOf(p.t)} y1={PY1} y2={PY1 + 5} stroke="#46413b" strokeWidth={1.5} />
            <text x={xOf(p.t)} y={PY1 + 18} textAnchor="middle" fontSize={11} fill="#34302b">
              {i === 0 ? "0" : `${p.t / 60}m`}
            </text>
          </g>
        ))}
        {visible.slice(1).map((p, i) => {
          const from = visible[i];
          const flat = stages[i].target === (i === 0 ? -1 : stages[i - 1].target);
          return (
            <text key={i} x={r2((xOf(from.t) + xOf(p.t)) / 2)} y={PY1 + 36} textAnchor="middle" fontSize={11} fontWeight={i === current ? 800 : 500} fill={i === current ? "#d0683a" : "#34302b"}>
              <SvgT en={`stage ${i + 1}${flat ? " · flat" : ""}`} bn={`স্টেজ ${i + 1}${flat ? " · স্থির" : ""}`} />
            </text>
          );
        })}

        <path d={area} fill="#d0683a" opacity={0.1} />
        {step < 7 && futurePoints.length > 1 ? <path d={line(futurePoints)} fill="none" stroke="#c6bbac" strokeWidth={2.5} strokeDasharray="5 6" strokeLinecap="round" strokeLinejoin="round" /> : null}
        <path d={line(visible)} fill="none" stroke="#e8b79c" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        <path d={line(travelled)} fill="none" stroke="#d0683a" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

        {step === 2 ? (
          <g>
            <line x1={xOf(60)} x2={xOf(240)} y1={yOf(PEAK_VUS)} y2={yOf(PEAK_VUS)} stroke="#a8503a" strokeWidth={2.5} strokeDasharray="6 5" />
            <Pill className="dts-hop" x={300} y={44} en="“stay at 200” ✗" bn="“stay at 200” ✗ ভুল" />
          </g>
        ) : null}
        {step >= 2 && step < 7 ? <circle cx={xOf(240)} cy={yOf(PEAK_VUS)} r={step === 2 ? 9 : 7} fill="none" stroke="#4f9a58" strokeWidth={3} /> : null}

        <line x1={dotX} x2={dotX} y1={dotY} y2={PY1} stroke="#46413b" strokeWidth={1.5} strokeDasharray="3 4" />
        <circle cx={dotX} cy={dotY} r={8} fill="#fffaf2" stroke="#1d1b18" strokeWidth={3} />
        <Pill x={140} y={44} en={`${clock} · ${vus} VUs`} bn={`${clock} · ${vus} VU`} tone="green" />

        {/* The link from the chart to the server, and the reply. */}
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={vus > 0} />
        <Link id="k6sc-link-req" from={a1} to={b1} state={vus > 0 ? "request" : "idle"} bend={0} />
        {!reduced && vus > 0 ? <Traveller path={path1} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={561} y={128} en={`${vus} VU`} bn={`${vus} VU`} />
        {showChecks ? (
          <g>
            <Link id="k6sc-link-res" from={a2} to={b2} state={vus > 0 ? "response" : "idle"} bend={0} />
            {!reduced && vus > 0 ? <Traveller path={path2} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={561} y={218} en="2 checks" bn="2টি check" />
          </g>
        ) : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="violet" icon="server" active={vus > 0} dim={vus === 0} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />]} />
        {showChecks ? (
          <g>
            <Pill className="dts-hop" x={SERVER.x} y={268} en="✓ status is 200" bn="✓ status 200 হলো" tone="green" />
            <Pill className="dts-hop" x={SERVER.x} y={298} en={pass < 100 ? "✗ time < 500 ms" : "✓ time < 500 ms"} bn={pass < 100 ? "✗ সময় < 500 ms" : "✓ সময় < 500 ms"} tone={pass < 100 ? "paper" : "green"} />
          </g>
        ) : (
          <Pill className="dts-hop" x={SERVER.x} y={268} en="1 iteration/s per VU" bn="প্রতি VU-তে 1 iteration/s" />
        )}

        {/* Iterations and checks. */}
        <rect x={38.5} y={324.5} width={434} height={panelH} rx={16} fill="#1d1b18" />
        <rect x={36} y={322} width={434} height={panelH} rx={16} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        <text x={BAR_X} y={346} fontSize={12} fontWeight={700} fill="#1d1b18">
          <SvgT en={`iterations · ${formatNumber(iters)}`} bn={`ইটারেশন · ${formatNumber(iters)}`} />
        </text>
        <rect x={BAR_X} y={354} width={BAR_W} height={16} rx={6} fill="none" stroke="#c6bbac" strokeWidth={1.5} />
        <rect x={BAR_X} y={354} width={barFill} height={16} rx={6} fill="#9dbde4" stroke="#46413b" strokeWidth={1.5} />
        {!showChecks ? (
          <text x={BAR_X} y={394} fontSize={12} fill="#34302b">
            <SvgT en="≈ average VUs × seconds" bn="≈ গড় VU × সেকেন্ড" />
          </text>
        ) : (
          <g>
            <text x={BAR_X} y={396} fontSize={12} fontWeight={700} fill="#1d1b18">
              <SvgT en={`checks · ${formatNumber(checks)} · ${pass} % passed`} bn={`চেক · ${formatNumber(checks)} · ${pass} % সফল`} />
            </text>
            <rect x={BAR_X} y={404} width={BAR_W} height={16} rx={6} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
            <rect x={BAR_X} y={404} width={passW} height={16} rx={6} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
          </g>
        )}
        {watching ? (
          <g>
            <line x1={markX} x2={markX} y1={398} y2={443} stroke="#1d1b18" strokeWidth={2.5} />
            <Pill className="dts-hop" x={markX - 86} y={456} en="threshold: rate>0.99" bn="সীমা: rate>0.99" tone={thresholdOk ? "green" : "paper"} />
          </g>
        ) : null}

        {/* The result of the test. */}
        <Tile x={RESULT.x} y={RESULT.y + RESULT.w * 0.75} w={RESULT.w * 1.55} active={result !== "running"} />
        <IsoCube x={RESULT.x} y={RESULT.y} w={RESULT.w} tone={resultTone} icon={result === "passed" ? "tick" : "steps"} dim={result === "running"} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en={resultWord.en} bn={resultWord.bn} />]} />
        {step >= 5 ? <Pill className="dts-hop" x={RESULT.x} y={342} en={result === "failed" ? "exit status: failed" : "exit status: ok"} bn={result === "failed" ? "exit status: ব্যর্থ" : "exit status: ঠিক"} tone={result === "failed" ? "paper" : "green"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Time" bn="সময়" />
          </span>
          <input
            type="range"
            min={0}
            max={end}
            step={SLIDER_STEP}
            value={t}
            aria-label={sliderLabel}
            aria-valuetext={valueText}
            onChange={(event) => {
              const value = Number(event.target.value);
              setPicked(value);
              onLive(value);
            }}
          />
          <span>{clock}</span>
        </label>
      </div>
    </div>
  );
}
