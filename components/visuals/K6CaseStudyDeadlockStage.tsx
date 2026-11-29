"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { FAILED_REQUESTS, LIMIT_MS, WINDOWS, sharesAccounts, visibleCount, viewFrom, type View } from "@/lib/visuals/k6-case-study-deadlock";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const COLS = [110, 290, 470, 650] as const;
const ROW_Y = 150;
const CUBE_W = 50;
const DB = { x: 400, y: 400, w: 44 };
const BAR_W = 100;

/** Where each window's link to MySQL starts and ends (w1 has no link). */
const LINKS: Record<string, { a: readonly [number, number]; b: readonly [number, number] }> = {
  w2: { a: [COLS[1], 322], b: [358, 366] },
  w3: { a: [COLS[2], 322], b: [436, 362] },
  w4: { a: [COLS[3], 322], b: [458, 404] },
};

/** Four windows along a timeline, with p95 and failed rate under each, and the MySQL cube they share. */
export function K6CaseStudyDeadlockStage({ step, reduced, onLive }: StageProps) {
  const [view, setView] = useState<View>("both");
  const shown = visibleCount(step);
  const showFail = view === "both";
  const locked = step >= 6;
  const cause = step >= 7;

  const label = useBn("Four 30-second windows with p95 and failed rate, and the MySQL database they share", "চারটা ৩০ সেকেন্ডের window, p95 ও ব্যর্থতার হার, আর তাদের শেয়ার করা MySQL ডেটাবেস");
  const group = useBn("View", "দৃশ্য");
  const bothText = useBn("p95 and failure rate", "p95 ও ব্যর্থতার হার");
  const p95Text = useBn("p95 only", "শুধু p95");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {WINDOWS.map((w, i) => (
          <Tile key={w.id} x={COLS[i]} y={ROW_Y + CUBE_W * 0.75 + 10} w={CUBE_W * 1.55} active={step >= 1 && step <= 4 && i === step - 1} />
        ))}
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={locked} />

        {WINDOWS.map((w) => {
          const link = LINKS[w.id];
          if (!link || !locked) return null;
          const shares = sharesAccounts(w.id);
          const path = linkPath(link.a, link.b, 0.1);
          return (
            <g key={w.id}>
              <Link id={`k6cs-link-${w.id}`} from={link.a} to={link.b} state={shares ? "request" : "skipped"} bend={0.1} />
              {shares && !reduced ? <Traveller path={path} colour="#d0683a" /> : null}
            </g>
          );
        })}

        {WINDOWS.map((w, i) => {
          const x = COLS[i];
          const on = i < shown;
          const bad = on && showFail && w.failures > 0;
          const p95Width = Math.round((w.worstP95 / LIMIT_MS) * BAR_W * 100) / 100;
          const failWidth = Math.max(w.failures > 0 ? 2 : 0, Math.round(w.failedPct * (BAR_W / 100) * 100) / 100);
          return (
            <g key={w.id}>
              <Pill className="dts-hop" x={x} y={ROW_Y - CUBE_W * 1.155 - 18} en={`${w.startS}–${w.endS} s`} bn={`${w.startS}–${w.endS} s`} />
              <IsoCube
                x={x}
                y={ROW_Y}
                w={CUBE_W}
                tone={!on ? "blue" : bad ? "yellow" : "green"}
                icon="level"
                active={step >= 1 && step <= 4 && i === step - 1}
                dim={!on}
                lines={[<SvgT key="a" en={w.id} bn={w.id} />, <SvgT key="b" en={`${w.flows} flows`} bn={`${w.flows}টা flow`} />]}
              />
              {on ? (
                <g className="dts-hop">
                  <Pill x={x} y={246} en={`p95 ${w.worstP95} ms`} bn={`p95 ${w.worstP95} ms`} tone="green" />
                  <rect x={x - BAR_W / 2} y={263} width={BAR_W} height={7} rx={3.5} fill="none" stroke="#46413b" strokeWidth="1.2" />
                  <rect x={x - BAR_W / 2} y={263} width={p95Width} height={7} rx={3.5} fill="#4f9a58" />
                  {showFail ? (
                    <g>
                      <rect x={x - BAR_W / 2} y={277} width={BAR_W} height={7} rx={3.5} fill="none" stroke="#46413b" strokeWidth="1.2" />
                      <rect x={x - BAR_W / 2} y={277} width={failWidth} height={7} rx={3.5} fill="#d0683a" />
                      <Pill x={x} y={303} en={`failed ${w.failures} / ${w.requests}`} bn={`ব্যর্থ ${w.failures} / ${w.requests}`} tone={w.failures === 0 ? "green" : "paper"} />
                    </g>
                  ) : null}
                </g>
              ) : null}
            </g>
          );
        })}

        {step >= 5 ? <Pill className="dts-hop" x={400} y={24} en={`limit: p95 under ${LIMIT_MS} ms`} bn={`সীমা: p95 ${LIMIT_MS} ms-এর নিচে`} /> : null}

        <IsoCube
          x={DB.x}
          y={DB.y}
          w={DB.w}
          tone={cause ? "yellow" : "violet"}
          icon="db"
          active={locked}
          dim={!locked}
          lines={[<SvgT key="a" en="MySQL" bn="MySQL" />, <SvgT key="b" en={cause ? "deadlock" : locked ? "locks" : "database"} bn={cause ? "ডেডলক" : locked ? "লক" : "ডেটাবেস"} />]}
        />
        {locked ? (
          <g className="dts-hop">
            <Pill x={170} y={400} en="Customer 1 · locked" bn="Customer 1 · লক" />
            <Pill x={170} y={440} en="Customer 2 · locked" bn="Customer 2 · লক" />
            <Pill x={640} y={440} en="w4 · no shared account" bn="w4 · শেয়ার নেই" tone="green" />
          </g>
        ) : null}
        {cause ? (
          <g className="dts-hop">
            <Pill x={640} y={400} en={`HTTP 500 · ${FAILED_REQUESTS}`} bn={`HTTP 500 · ${FAILED_REQUESTS}টা`} />
            <Pill x={400} y={488} en="no index on account" bn="account-এ index নেই" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={showFail} aria-label={bothText} onClick={() => { setView("both"); onLive("both"); }}>
          <T en="p95 + failure rate" bn="p95 + ব্যর্থতার হার" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!showFail} aria-label={p95Text} onClick={() => { setView(viewFrom("p95")); onLive("p95"); }}>
          <T en="p95 only" bn="শুধু p95" />
        </button>
      </div>
    </div>
  );
}
