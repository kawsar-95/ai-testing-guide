"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_R, DEFAULT_W, MAX_BAR_MS, N_REPLICAS, latencies, readSet, sceneFor, updatedCount } from "@/lib/visuals/pacelc";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const APP = { x: 110, y: 250 };
const REPLICA_X = 420;
const REPLICA_W = 48;
const PANEL_X = 560;
const PANEL_W = 210;
const PANEL_MID = PANEL_X + PANEL_W / 2;

const round = (v: number) => Math.round(v * 100) / 100;
const replicaY = (i: number, n: number) => (n === 1 ? 250 : [100, 250, 400][i] ?? 250);

/** One write and one read over N replicas, with sliders for W and R. */
export function PacelcStage({ step, reduced, onLive }: StageProps) {
  const [w, setW] = useState(DEFAULT_W);
  const [r, setR] = useState(DEFAULT_R);
  const sc = sceneFor(step, { w, r });
  const times = latencies(sc.wan, sc.n);
  const acked = updatedCount(sc.w, sc.n);
  const reads = readSet(sc.r, sc.n);
  const showRules = step >= 2;
  const sum = sc.r + sc.w;
  const barWidth = round((PANEL_W * sc.waitMs) / MAX_BAR_MS);

  const label = useBn(
    `PACELC: ${sc.n} replicas, a write waits for ${sc.w}, a read asks ${sc.r}`,
    `PACELC: ${sc.n}টি রিপ্লিকা, রাইট ${sc.w}টির জন্য অপেক্ষা করে, রিড ${sc.r}টিকে জিজ্ঞেস করে`,
  );
  const group = useBn("Quorum sliders", "কোরাম স্লাইডার");
  const wLabel = useBn("W: replicas a write waits for", "W: যতগুলো রিপ্লিকার জন্য রাইট অপেক্ষা করে");
  const rLabel = useBn("R: replicas a read asks", "R: যতগুলো রিপ্লিকাকে রিড জিজ্ঞেস করে");

  const a = [APP.x + 92, APP.y + 4] as const;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + 28} w={104} active />
        {Array.from({ length: sc.n }, (_, i) => (
          <Tile key={i} x={REPLICA_X} y={replicaY(i, sc.n) + REPLICA_W * 0.75} w={REPLICA_W * 1.55} active={step >= 2 && i < acked} />
        ))}

        {Array.from({ length: sc.n }, (_, i) => {
          const y = replicaY(i, sc.n);
          const b = [REPLICA_X - REPLICA_W - 10, y] as const;
          const done = step >= 2 && i < acked;
          const path = linkPath(a, b, 0);
          const mx = round((a[0] + b[0]) / 2);
          const my = round((a[1] + b[1]) / 2);
          return (
            <g key={i}>
              <Link id={`pacelc-link-${i}`} from={a} to={b} state={done ? "response" : "request"} bend={0} />
              {!reduced ? <Traveller path={path} reverse={done} colour={done ? "#4f9a58" : "#d0683a"} /> : null}
              <Pill className="dts-hop" x={mx} y={my} en={`${times[i]} ms`} bn={`${times[i]} ms`} tone={done ? "green" : "paper"} />
            </g>
          );
        })}

        <IsoLaptop x={APP.x} y={APP.y} active />
        <Pill x={APP.x} y={APP.y + 92} en="app" bn="অ্যাপ" tone="green" />

        {Array.from({ length: sc.n }, (_, i) => {
          const y = replicaY(i, sc.n);
          const done = step >= 2 && i < acked;
          const isRead = step >= 2 && reads.includes(i);
          const tone: Tone = sc.wan && i === 2 ? "violet" : i === 0 ? "yellow" : "blue";
          const name = sc.n === 1 ? { en: "Server", bn: "সার্ভার" } : { en: `Replica ${i + 1}`, bn: `রিপ্লিকা ${i + 1}` };
          let note: { en: string; bn: string };
          if (step === 0) note = { en: "only copy", bn: "একমাত্র কপি" };
          else if (step === 1) note = { en: "a copy", bn: "একটা কপি" };
          else if (done) note = isRead ? { en: "new · read", bn: "নতুন · রিড" } : { en: "new value", bn: "নতুন মান" };
          else note = isRead ? { en: "old · read", bn: "পুরোনো · রিড" } : { en: "old value", bn: "পুরোনো মান" };
          return (
            <g key={i}>
              <IsoCube x={REPLICA_X} y={y} w={REPLICA_W} tone={tone} icon="db" active={done || step < 2} lines={[<SvgT key="n" en={name.en} bn={name.bn} />]} />
              <Pill className="dts-hop" x={REPLICA_X} y={round(y + REPLICA_W * 1.155 + 20)} en={note.en} bn={note.bn} tone={done || step < 2 ? "green" : "paper"} />
            </g>
          );
        })}

        {step === 0 ? <Pill className="dts-hop" x={PANEL_MID} y={250} en="if it fails: data lost" bn="ব্যর্থ হলে ডেটা হারায়" /> : null}
        {step === 1 ? (
          <g>
            <Pill className="dts-hop" x={PANEL_MID} y={230} en="more than one copy" bn="একাধিক কপি" tone="green" />
            <Pill className="dts-hop" x={PANEL_MID} y={280} en="when is a write done?" bn="রাইট কখন সম্পন্ন?" />
          </g>
        ) : null}

        {showRules ? (
          <g>
            <text x={PANEL_X} y={86} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="write wait" bn="রাইটের অপেক্ষা" />
            </text>
            <text x={PANEL_X + PANEL_W} y={86} textAnchor="end" fontSize="13" fontWeight="800" fill="#1d1b18">
              {`${sc.waitMs} ms`}
            </text>
            <rect x={PANEL_X} y={96} width={PANEL_W} height={18} rx={9} fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
            <rect x={PANEL_X + 2} y={98} width={Math.max(0, barWidth - 4)} height={14} rx={7} fill={sc.waitMs > 40 ? "#d0683a" : "#e0b040"} style={reduced ? undefined : { transition: "width 300ms ease" }} />
            <text x={PANEL_X} y={134} fontSize="11" fill="#34302b">
              <SvgT en={`W = ${sc.w} of ${sc.n} answers`} bn={`${sc.n}-এর মধ্যে W = ${sc.w}টি উত্তর`} />
            </text>
            <Pill
              className="dts-hop"
              x={PANEL_MID}
              y={190}
              en={sc.consistent ? "read: fresh" : "read: may be stale"}
              bn={sc.consistent ? "পড়া: সর্বশেষ" : "পড়া: পুরোনো হতে পারে"}
              tone={sc.consistent ? "green" : "paper"}
            />
            <text x={PANEL_MID} y={250} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
              {`R ${sc.r} + W ${sc.w} = ${sum}`}
            </text>
            <text x={PANEL_MID} y={272} textAnchor="middle" fontSize="14" fontWeight="800" fill={sc.consistent ? "#4f9a58" : "#d0683a"}>
              {`${sum} ${sum > sc.n ? ">" : "≤"} N (${sc.n})`}
            </text>
            <text x={PANEL_MID} y={296} textAnchor="middle" fontSize="12" fill="#34302b">
              <SvgT en={sc.consistent ? "more than N: consistent" : "N or less: stale possible"} bn={sc.consistent ? "N-এর বেশি: কনসিসটেন্ট" : "N বা কম: পুরোনো সম্ভব"} />
            </text>
            {step === 5 ? <Pill className="dts-hop" x={PANEL_MID} y={338} en="R + W = N" bn="R + W = N (সমান)" /> : null}
          </g>
        ) : null}

        {sc.wan ? <Pill className="dts-hop" x={560} y={440} en="wide area network" bn="ওয়াইড এরিয়া" tone="paper" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="W" bn="W (রাইট)" /> · {sc.w}
          </span>
          <input
            type="range"
            min={1}
            max={N_REPLICAS}
            step={1}
            value={sc.w}
            disabled={!sc.free}
            aria-label={wLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setW(v);
              onLive({ w: v, r });
            }}
          />
        </label>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="R" bn="R (রিড)" /> · {sc.r}
          </span>
          <input
            type="range"
            min={1}
            max={N_REPLICAS}
            step={1}
            value={sc.r}
            disabled={!sc.free}
            aria-label={rLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setR(v);
              onLive({ w, r: v });
            }}
          />
        </label>
        {!sc.free ? (
          <span>
            <T en="Preset for this step. Sliders work on the quorum step and the last step." bn="এই ধাপের জন্য নির্ধারিত। কোরাম ধাপে আর শেষ ধাপে স্লাইডার চলে।" />
          </span>
        ) : null}
      </div>
    </div>
  );
}
