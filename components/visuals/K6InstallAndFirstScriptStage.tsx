"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  fmtMs,
  httpReqs,
  ITERATIONS,
  iterationMs,
  REQ_MS,
  reqsSent,
  sleepOf,
  SLEEP_DEFAULT,
  SLEEP_MAX,
  SLEEP_MIN,
  startedIterations,
  summaryShown,
  totalMs,
  doneIterations,
} from "@/lib/visuals/k6-install-and-first-script";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 130, y: 130 };
const K6 = { x: 400, y: 130, w: 52 };
const PIZZA = { x: 690, y: 130, w: 52 };
const DOT_Y = 290;
const BAR = { x: 160, y: 350, h: 24, perS: 150 };

const INK = "#1d1b18";
const EDGE = "#46413b";
const REQUEST = "#d0683a";
const RESPONSE = "#4f9a58";

/** The text under the terminal laptop, by step. */
function terminalText(step: number): { en: string; bn: string } {
  if (step === 0) return { en: "$ k6 version", bn: "$ k6 version" };
  if (step === 1) return { en: "first-script.js", bn: "ফাইল first-script.js" };
  if (step === 6) return { en: "docker run … run -", bn: "docker run … run -" };
  return { en: "$ k6 run first-script.js", bn: "$ k6 run first-script.js" };
}

/** A small mono-like row of the summary card: name on the left, value on the right. */
function Row({ y, name, value, hot = false }: { y: number; name: string; value: string; hot?: boolean }) {
  return (
    <g>
      {hot ? <rect x={186} y={y - 15} width={428} height={22} rx={6} fill="#cfe3b2" opacity={0.7} /> : null}
      <text x={200} y={y} fontSize="13" fontWeight="700" fill={INK}>
        <SvgT en={name} bn={name} />
      </text>
      <text x={600} y={y} fontSize="13" fontWeight="800" textAnchor="end" fill={INK}>
        <SvgT en={value} bn={value} />
      </text>
    </g>
  );
}

/** From install to the first summary: one iteration is a request plus a sleep, ten of them make the run. */
export function K6InstallAndFirstScriptStage({ step, reduced, onLive }: StageProps) {
  const [sleep, setSleep] = useState(SLEEP_DEFAULT);
  const s = sleepOf(sleep);
  const started = startedIterations(step);
  const done = doneIterations(step);
  const sent = reqsSent(step);
  const iterMs = iterationMs(s);
  const showSummary = summaryShown(step);
  const showBar = step === 2 || step === 3 || step === 4 || step === 7;
  const showSleep = step >= 3;
  const terminal = terminalText(step);
  const docker = step === 6;

  const label = useBn(
    `k6 runs ${ITERATIONS} iterations: ${sent} requests sent, sleep ${s} s, iteration_duration ${fmtMs(iterMs)}`,
    `k6 ${ITERATIONS}টি iteration চালায়: ${sent}টি অনুরোধ গেছে, sleep ${s} s, iteration_duration ${fmtMs(iterMs)}`,
  );
  const group = useBn("Sleep time", "sleep-এর সময়");
  const sliderLabel = useBn("Sleep time in seconds", "sleep-এর সময় (সেকেন্ড)");

  const reqW = (REQ_MS / 1000) * BAR.perS;
  const sleepW = s * BAR.perS;
  const barW = reqW + sleepW;

  const aL = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const bL = [K6.x - K6.w - 10, K6.y] as const;
  const aP = [K6.x + K6.w + 10, K6.y] as const;
  const bP = [PIZZA.x - PIZZA.w - 10, PIZZA.y] as const;
  const pathL = linkPath(aL, bL, 0);
  const pathP = linkPath(aP, bP, 0);
  const runState = step >= 2 ? "request" : "idle";
  const pizzaState = step === 2 ? "request" : step >= 3 && step <= 4 ? "response" : "idle";

  const dots = Array.from({ length: ITERATIONS }, (_, i) => {
    const x = 400 + (i - (ITERATIONS - 1) / 2) * 52;
    const running = i < started && i >= done;
    const finished = i < done;
    return { x, running, finished };
  });

  const noteBelow = (): { en: string; bn: string } | null => {
    if (step === 0) return { en: "k6 v<version>", bn: "k6 v<version>" };
    if (step === 1) return { en: "default function", bn: "default function" };
    if (step === 2) return { en: "http.get(…)", bn: "http.get(…)" };
    if (step === 3) return { en: `sleep(${s})`, bn: `sleep(${s})` };
    if (step === 4) return { en: `total ≈ ${fmtMs(totalMs(s))}`, bn: `মোট ≈ ${fmtMs(totalMs(s))}` };
    if (step === 6) return { en: "grafana/k6", bn: "ইমেজ grafana/k6" };
    return null;
  };
  const below = noteBelow();

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1 || docker} />
        <Tile x={K6.x} y={K6.y + K6.w * 0.75} w={K6.w * 1.55} active={step >= 1} />
        <Tile x={PIZZA.x} y={PIZZA.y + PIZZA.w * 0.75} w={PIZZA.w * 1.55} active={step === 2} />

        <Link id="k6-link-run" from={aL} to={bL} state={runState} bend={0} />
        <Link id="k6-link-get" from={aP} to={bP} state={pizzaState} bend={0} />
        {!reduced && docker ? <Traveller path={pathL} colour={REQUEST} /> : null}
        {!reduced && step === 2 ? <Traveller path={pathP} colour={REQUEST} /> : null}
        {docker ? <Pill className="dts-hop" x={(aL[0] + bL[0]) / 2} y={aL[1] - 24} en="stdin" bn="stdin" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={(aP[0] + bP[0]) / 2} y={aP[1] - 24} en="GET" bn="GET" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1 || docker} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en={terminal.en} bn={terminal.bn} tone="green" />

        <IsoCube x={K6.x} y={K6.y} w={K6.w} tone="blue" icon="steps" active={step >= 1} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en="one VU" bn="একটা VU" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={K6.x} y={K6.y - K6.w * 1.155 - 18} en={`iterations: ${ITERATIONS}`} bn={`iterations: ${ITERATIONS}`} /> : null}
        {below ? <Pill className="dts-hop" x={K6.x} y={K6.y + K6.w * 1.155 + 22} en={below.en} bn={below.bn} /> : null}

        <IsoCube x={PIZZA.x} y={PIZZA.y} w={PIZZA.w} tone="yellow" icon="server" dim={step < 2} lines={[<SvgT key="a" en="QuickPizza" bn="QuickPizza" />, <SvgT key="b" en="demo site" bn="ডেমো সাইট" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={PIZZA.x} y={PIZZA.y - PIZZA.w * 1.155 - 18} en="quickpizza.grafana.com" bn="quickpizza.grafana.com" /> : null}

        {/* The ten iterations, one dot for each. */}
        <Pill x={400} y={DOT_Y - 30} en={`iterations · ${done} / ${ITERATIONS}`} bn={`iterations · ${done} / ${ITERATIONS}`} tone={done === ITERATIONS ? "green" : "paper"} />
        {dots.map((d, i) => (
          <g key={i}>
            <circle cx={d.x} cy={DOT_Y} r={15} fill={d.finished ? RESPONSE : d.running ? REQUEST : "none"} stroke={d.finished || d.running ? EDGE : "#c6bbac"} strokeWidth={d.finished || d.running ? 2 : 1.5} strokeDasharray={d.finished || d.running ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            {d.finished || d.running ? (
              <text x={d.x} y={DOT_Y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                {i + 1}
              </text>
            ) : null}
          </g>
        ))}

        {/* One iteration as a bar: the request, then the sleep. The gap is the sleep. */}
        {showBar ? (
          <g>
            <rect x={BAR.x} y={BAR.y} width={reqW} height={BAR.h} rx={4} fill={REQUEST} stroke={EDGE} strokeWidth={1.5} />
            {showSleep && sleepW > 0 ? <rect x={BAR.x + reqW} y={BAR.y} width={sleepW} height={BAR.h} rx={4} fill="#e3d8c8" stroke={EDGE} strokeWidth={1.5} strokeDasharray="5 4" /> : null}
            <Pill className="dts-hop" x={BAR.x + reqW / 2 + 40} y={BAR.y + BAR.h + 40} en={`http_req_duration · ${fmtMs(REQ_MS)}`} bn={`http_req_duration · ${fmtMs(REQ_MS)}`} />
            {showSleep && sleepW > 0 ? <Pill className="dts-hop" x={BAR.x + reqW + sleepW / 2} y={BAR.y - 26} en={step === 7 ? `gap = sleep · ${s} s` : `sleep · ${s} s`} bn={step === 7 ? `ফারাক = sleep · ${s} s` : `sleep · ${s} s`} /> : null}
            {showSleep && sleepW === 0 ? <Pill className="dts-hop" x={BAR.x + 60} y={BAR.y - 26} en={step === 7 ? "gap = 0 · no sleep" : "sleep · 0 s"} bn={step === 7 ? "ফারাক = 0 · sleep নেই" : "sleep · 0 s"} /> : null}
            {showSleep ? (
              <Pill className="dts-hop" x={BAR.x + barW / 2 + 60} y={BAR.y + BAR.h + 82} en={`iteration_duration · ${fmtMs(iterMs)}`} bn={`iteration_duration · ${fmtMs(iterMs)}`} tone={step === 7 ? "green" : "paper"} />
            ) : null}
            {showSleep ? <path d={`M${BAR.x} ${BAR.y + BAR.h + 10}H${BAR.x + barW}`} stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" /> : null}
          </g>
        ) : null}

        {/* The end-of-test summary card. */}
        {showSummary ? (
          <g>
            <rect x={174} y={336 + 3} width={456} height={150} rx={12} fill={INK} />
            <rect x={170} y={336} width={460} height={150} rx={12} fill="#fffaf2" stroke={INK} strokeWidth={2} />
            <text x={400} y={358} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
              <SvgT en="End-of-test summary" bn="টেস্ট শেষের summary" />
            </text>
            <Row y={384} name="http_reqs" value={`${httpReqs()}`} hot />
            <Row y={408} name="iterations" value={`${ITERATIONS}`} hot />
            <Row y={432} name="http_req_duration" value={fmtMs(REQ_MS)} />
            <Row y={456} name="iteration_duration" value={fmtMs(iterMs)} />
            <text x={400} y={476} textAnchor="middle" fontSize="11" fill="#34302b">
              <SvgT en="durations: example numbers, not measured" bn="সময়: উদাহরণ সংখ্যা, মাপা নয়" />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="sleep" bn="স্লিপ (sleep)" />: {s} s
          </span>
          <input
            type="range"
            min={SLEEP_MIN}
            max={SLEEP_MAX}
            step={1}
            value={s}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = sleepOf(Number(e.target.value));
              setSleep(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
