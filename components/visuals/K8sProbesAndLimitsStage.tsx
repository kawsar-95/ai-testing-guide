"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_THRESHOLD,
  MAX_THRESHOLD,
  MEMORY,
  MIN_THRESHOLD,
  OOM_EXIT_CODE,
  PERIOD_SECONDS,
  clampThreshold,
  detectSeconds,
  memory,
  overLimit,
  readyPods,
  restarting,
  restarts,
  rowFor,
  trafficOn,
  type Outcome,
  type ProbeKind,
} from "@/lib/visuals/k8s-probes-and-limits";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 85, y: 150 };
const SERVICE = { x: 335, y: 150, w: 52 };
const POD = { x: 640, y: 150, w: 56 };

type Text = { en: string; bn: string };

/** What the Pod's probe pill says at each step. */
const POD_NOTE: readonly Text[] = [
  { en: "startup probe: running", bn: "startup probe: চলছে" },
  { en: "readiness: passing", bn: "readiness: সফল" },
  { en: "readiness: failing", bn: "readiness: ব্যর্থ" },
  { en: "liveness: failing", bn: "liveness: ব্যর্থ" },
  { en: "container restarting", bn: "কনটেইনার রিস্টার্ট" },
  { en: "memory over limit", bn: "মেমরি সীমার বেশি" },
  { en: `OOMKilled · ${OOM_EXIT_CODE}`, bn: `OOMKilled · কোড ${OOM_EXIT_CODE}` },
];

/** The one line at the bottom: the lesson of the step. */
const AHA: readonly Text[] = [
  { en: "startup first: the others wait", bn: "আগে startup: বাকিরা অপেক্ষায়" },
  { en: "ready: the Service sends traffic", bn: "ready: Service ট্রাফিক পাঠায়" },
  { en: "readiness fails: traffic stops only", bn: "readiness ব্যর্থ: শুধু ট্রাফিক বন্ধ" },
  { en: "liveness fails: a restart follows", bn: "liveness ব্যর্থ: রিস্টার্ট আসছে" },
  { en: "restart: back to the startup probe", bn: "রিস্টার্ট: আবার startup probe" },
  { en: "over the limit: the kernel steps in", bn: "সীমা পেরোলে kernel আসে" },
  { en: "OOMKilled, then a restart", bn: "OOMKilled, তারপর রিস্টার্ট" },
];

const CELL: Record<Exclude<Outcome, "empty" | "unused">, { fill: string; glyph: string }> = {
  ok: { fill: "#4f9a58", glyph: "✓" },
  fail: { fill: "#d0683a", glyph: "✗" },
  wait: { fill: "#f0c460", glyph: "…" },
};

const r2 = (n: number) => Math.round(n * 100) / 100;

const CELL_W = 26;
const CELL_GAP = 6;
const ROW_X = 130;
const ROW_Y: Record<ProbeKind, number> = { startup: 322, readiness: 367, liveness: 412 };
const ROW_NAME: Record<ProbeKind, Text> = {
  startup: { en: "startup", bn: "স্টার্টআপ" },
  readiness: { en: "readiness", bn: "রেডিনেস" },
  liveness: { en: "liveness", bn: "লাইভনেস" },
};

const BAR = { x: 500, y: 292, w: 240, h: 16 };

/** One probe row: a name, its cells and a short result. Pure drawing, no hooks. */
function ProbeRow({ kind, cells, result, reduced, tone }: { kind: ProbeKind; cells: readonly Outcome[]; result: Text | null; reduced: boolean; tone: "paper" | "green" }) {
  const cy = ROW_Y[kind];
  const textX = ROW_X + cells.length * (CELL_W + CELL_GAP) + 6;
  return (
    <g>
      <text x={40} y={cy + 4} fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en={ROW_NAME[kind].en} bn={ROW_NAME[kind].bn} />
      </text>
      {cells.map((cell, i) => {
        const x = ROW_X + i * (CELL_W + CELL_GAP);
        const filled = cell === "ok" || cell === "fail" || cell === "wait";
        const spec = filled ? CELL[cell] : null;
        return (
          <g key={i}>
            <rect
              x={x}
              y={cy - 13}
              width={CELL_W}
              height={26}
              rx={5}
              fill={spec ? spec.fill : "none"}
              stroke={cell === "unused" ? "#d8cfc2" : spec ? "#46413b" : "#8d8374"}
              strokeWidth={1.5}
              strokeDasharray={spec ? undefined : "4 4"}
              opacity={cell === "unused" ? 0.55 : 1}
              style={reduced ? undefined : { transition: "fill 300ms ease" }}
            />
            {spec ? (
              <text x={x + CELL_W / 2} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                {spec.glyph}
              </text>
            ) : null}
          </g>
        );
      })}
      {result ? (
        <text x={textX} y={cy + 4} fontSize="12" fontWeight="700" fill={tone === "green" ? "#3d7a46" : "#a8503a"}>
          <SvgT en={result.en} bn={result.bn} />
        </text>
      ) : null}
    </g>
  );
}

/** A Pod with probes, a Service that follows readiness, and a memory bar that meets its limit. */
export function K8sProbesAndLimitsStage({ step, reduced, onLive }: StageProps) {
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);
  const t = clampThreshold(threshold);
  const traffic = trafficOn(step);
  const down = restarting(step);
  const mem = memory(step);
  const over = overLimit(step);
  const detect = detectSeconds(t);
  const k = BAR.w / MEMORY.scale;

  const label = useBn(
    `Pod with probes: ${readyPods(step)} ready, ${restarts(step)} restarts, failureThreshold ${t}`,
    `প্রোবসহ Pod: ${readyPods(step)}টি ready, ${restarts(step)}টি রিস্টার্ট, failureThreshold ${t}`,
  );
  const group = useBn("failureThreshold", "failureThreshold (ব্যর্থতার সীমা)");
  const sliderLabel = useBn("failureThreshold from 1 to 6", "failureThreshold ১ থেকে ৬ (slider)");
  const sliderValue = useBn(`${t} failures, detect in ${detect} s`, `${t}বার ব্যর্থ, ${detect} s-এ শনাক্ত`);

  const startup = rowFor("startup", step, t);
  const readiness = rowFor("readiness", step, t);
  const liveness = rowFor("liveness", step, t);
  const readyFail = readiness[0] === "fail";
  const liveFail = liveness[0] === "fail";

  const startupResult: Text | null = step === 0 || down ? { en: "others wait", bn: "বাকিরা অপেক্ষায়" } : { en: "passed", bn: "সফল" };
  const readyResult: Text | null = readyFail ? { en: "traffic stops", bn: "ট্রাফিক বন্ধ" } : traffic ? { en: "traffic on", bn: "ট্রাফিক চালু" } : null;
  const liveResult: Text | null = liveFail ? { en: `${t} fails = restart`, bn: `${t} ব্যর্থ = রিস্টার্ট` } : liveness[0] === "ok" ? { en: "healthy", bn: "সুস্থ" } : null;

  const a1 = [LAPTOP.x + 80, LAPTOP.y + 4] as const;
  const b1 = [SERVICE.x - SERVICE.w - 10, SERVICE.y] as const;
  const a2 = [SERVICE.x + SERVICE.w + 10, SERVICE.y] as const;
  const b2 = [POD.x - POD.w - 10, POD.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  const usedW = r2(Math.min(mem.used, MEMORY.limit) * k);
  const overW = over ? r2((mem.wants - MEMORY.limit) * k) : 0;
  const note = POD_NOTE[step] ?? POD_NOTE[0]!;
  const aha = AHA[step] ?? AHA[0]!;
  const memLine: Text = over
    ? { en: `tries ${mem.wants} MiB`, bn: `চায় ${mem.wants} MiB` }
    : step === 6
      ? { en: `OOMKilled · exit ${OOM_EXIT_CODE}`, bn: `OOMKilled · এক্সিট ${OOM_EXIT_CODE}` }
      : { en: `uses ${mem.used} MiB (example)`, bn: `ব্যবহার ${mem.used} MiB (উদাহরণ)` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={SERVICE.x} y={SERVICE.y + SERVICE.w * 0.75} w={SERVICE.w * 1.55} active={traffic} />
        <Tile x={POD.x} y={POD.y + POD.w * 0.75} w={POD.w * 1.55} active={traffic} />

        <Link id="kpl-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="kpl-link-out" from={a2} to={b2} state={traffic ? "response" : "skipped"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && traffic ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={r2((a1[0] + b1[0]) / 2)} y={r2(a1[1] - 26)} en="requests" bn="অনুরোধ" />
        <Pill className="dts-hop" x={r2((a2[0] + b2[0]) / 2)} y={r2(a2[1] - 26)} en={traffic ? "traffic" : "stopped"} bn={traffic ? "ট্রাফিক" : "বন্ধ"} tone={traffic ? "green" : "paper"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="you · client" bn="আপনি · ক্লায়েন্ট" tone="green" />

        <IsoCube x={SERVICE.x} y={SERVICE.y} w={SERVICE.w} tone="blue" icon="globe" active={traffic} lines={[<SvgT key="a" en="Service" bn="সার্ভিস" />]} />
        <Pill className="dts-hop" x={SERVICE.x} y={r2(SERVICE.y - SERVICE.w * 1.155 - 18)} en={`ready Pods · ${readyPods(step)}`} bn={`ready Pod · ${readyPods(step)}`} tone={traffic ? "green" : "paper"} />

        <IsoCube x={POD.x} y={POD.y} w={POD.w} tone={traffic ? "green" : "yellow"} icon="server" active={traffic} dim={down} lines={[<SvgT key="a" en="Pod" bn="পড" />, <SvgT key="b" en="container" bn="কনটেইনার" />]} />
        <Pill className="dts-hop" x={POD.x} y={r2(POD.y - POD.w * 1.155 - 18)} en={note.en} bn={note.bn} tone={traffic ? "green" : "paper"} />
        <Pill className="dts-hop" x={POD.x} y={252} en={`restarts · ${restarts(step)}`} bn={`রিস্টার্ট · ${restarts(step)}`} />

        {/* The probe rows: one cell for each probe, the unused slots are faint. */}
        <ProbeRow kind="startup" cells={startup} result={startupResult} reduced={reduced} tone={step === 0 || down ? "paper" : "green"} />
        <ProbeRow kind="readiness" cells={readiness} result={readyResult} reduced={reduced} tone={readyFail ? "paper" : "green"} />
        <ProbeRow kind="liveness" cells={liveness} result={liveResult} reduced={reduced} tone={liveFail ? "paper" : "green"} />

        {/* The memory bar with the request and the limit. */}
        <text x={BAR.x} y={282} fontSize="12" fontWeight="800" fill="#1d1b18">
          <SvgT en="memory" bn="মেমরি" />
        </text>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={4} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
        <rect x={BAR.x} y={BAR.y} width={usedW} height={BAR.h} rx={4} fill={over ? "#e0b040" : "#4f9a58"} style={reduced ? undefined : { transition: "width 400ms ease" }} />
        {over ? <rect x={r2(BAR.x + MEMORY.limit * k)} y={BAR.y} width={overW} height={BAR.h} rx={4} fill="#d0683a" opacity={0.75} stroke="#a8503a" strokeWidth={1.5} strokeDasharray="4 3" /> : null}
        <path d={`M${r2(BAR.x + MEMORY.request * k)} ${BAR.y - 4}V${BAR.y + BAR.h + 4}`} stroke="#46413b" strokeWidth={1.5} strokeDasharray="3 3" />
        <path d={`M${r2(BAR.x + MEMORY.limit * k)} ${BAR.y - 6}V${BAR.y + BAR.h + 6}`} stroke="#1d1b18" strokeWidth={3} />
        <text x={r2(BAR.x + MEMORY.request * k)} y={326} textAnchor="middle" fontSize="11" fill="#34302b">{MEMORY.request}</text>
        <text x={r2(BAR.x + MEMORY.limit * k)} y={326} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1d1b18">{MEMORY.limit}</text>
        <text x={r2(BAR.x + BAR.w / 2)} y={344} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`request ${MEMORY.request} · limit ${MEMORY.limit} MiB`} bn={`অনুরোধ ${MEMORY.request} · সীমা ${MEMORY.limit} MiB`} />
        </text>
        <text x={r2(BAR.x + BAR.w / 2)} y={362} textAnchor="middle" fontSize="12" fontWeight="800" fill={over || step === 6 ? "#a8503a" : "#34302b"}>
          <SvgT en={memLine.en} bn={memLine.bn} />
        </text>

        <Pill className="dts-hop" x={620} y={405} en={`detect = ${t} × ${PERIOD_SECONDS} s = ${detect} s`} bn={`শনাক্ত = ${t} × ${PERIOD_SECONDS} s = ${detect} s`} />
        <Pill className="dts-hop" x={400} y={470} en={aha.en} bn={aha.bn} tone={readyFail || liveFail || over ? "paper" : "green"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="failureThreshold" bn="failureThreshold (সীমা)" />
          </span>
          <input
            type="range"
            min={MIN_THRESHOLD}
            max={MAX_THRESHOLD}
            step={1}
            value={t}
            aria-label={sliderLabel}
            aria-valuetext={sliderValue}
            onChange={(e) => {
              const v = clampThreshold(Number(e.target.value));
              setThreshold(v);
              onLive(v);
            }}
          />
          <span>{t}</span>
        </label>
      </div>
    </div>
  );
}
