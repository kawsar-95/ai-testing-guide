"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DUE_MIN, MAX_BUSY, claudeBusy, clock, clockAt, delayMin, fireClock, firesSoFar, terminalClosed } from "@/lib/visuals/prospective-memory";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 250 };
const SCHED = { x: 400, y: 190, w: 58 };
const CLAUDE = { x: 690, y: 250, w: 52 };
const BAR = { x0: 150, w: 500, y: 410 };

/** The 4 pm reminder: laptop session, scheduler, Claude, and a line of minutes after the due time. */
export function ProspectiveMemoryStage({ step, reduced, onLive }: StageProps) {
  const [busy, setBusy] = useState(20);
  const [closedSwitch, setClosedSwitch] = useState(false);
  const live = { busy, closed: closedSwitch };
  const closed = terminalClosed(step, live);
  const isBusy = claudeBusy(step, live);
  const fires = firesSoFar(step, live);
  const delay = delayMin(step, live);
  const time = clockAt(step, live);
  const event = step >= 6;
  const fired = fires > 0;
  const lost = closed && step >= 3;
  const stored = step >= 1;
  const showBar = step >= 2 && !event;
  const busyX = BAR.x0 + (busy / MAX_BUSY) * BAR.w;
  const pillX = Math.max(330, Math.min(570, busyX));

  const label = useBn(
    `Reminder due at ${clock(DUE_MIN)}, terminal ${closed ? "closed" : "open"}, fires ${fires} of 1`,
    `${clock(DUE_MIN)}-এর রিমাইন্ডার, টার্মিনাল ${closed ? "বন্ধ" : "খোলা"}, চলেছে ${fires}/1`,
  );
  const group = useBn("Reminder controls", "রিমাইন্ডার নিয়ন্ত্রণ");
  const sliderLabel = useBn(`Busy minutes after due time: ${busy}`, `নির্ধারিত সময়ের পরে ব্যস্ত মিনিট: ${busy}`);
  const closedLabel = useBn("Close the terminal before 4 pm", "৪টার আগে টার্মিনাল বন্ধ করুন");

  const a1 = [LAPTOP.x + 92, LAPTOP.y - 8] as const;
  const b1 = [SCHED.x - SCHED.w - 12, SCHED.y + 10] as const;
  const a2 = [SCHED.x + SCHED.w + 12, SCHED.y + 10] as const;
  const b2 = [CLAUDE.x - CLAUDE.w - 12, CLAUDE.y - 10] as const;
  const path1 = linkPath(a1, b1, 0.1);
  const path2 = linkPath(a2, b2, 0.1);
  const link1State = step === 0 ? "request" : "idle";
  const link2State = fired && step === 3 ? "response" : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1 || step === 6} />
        <Tile x={SCHED.x} y={SCHED.y + SCHED.w * 0.75} w={SCHED.w * 1.55} active={stored && step <= 3} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active={isBusy || fired} />

        <Link id="pm-link-in" from={a1} to={b1} state={link1State} bend={0.1} />
        <Link id="pm-link-out" from={a2} to={b2} state={link2State} bend={0.1} />
        {!reduced && step === 0 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && fired && step === 3 ? <Traveller path={path2} colour="#4f9a58" /> : null}
        {step <= 1 ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={(a1[1] + b1[1]) / 2 - 40} en="prompt · 16:00" bn="প্রম্পট · 16:00" /> : null}
        {fired && step === 3 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={(a2[1] + b2[1]) / 2 - 40} en="fires once" bn="একবার চলে" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!closed} />
        {closed ? (
          <g>
            <polygon points={`${LAPTOP.x - 34},${LAPTOP.y + 10} ${LAPTOP.x + 12},${LAPTOP.y - 12} ${LAPTOP.x + 12},${LAPTOP.y - 66} ${LAPTOP.x - 34},${LAPTOP.y - 44}`} fill="#1d1b18" opacity="0.7" />
          </g>
        ) : null}
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en={closed ? "terminal closed" : "terminal open"} bn={closed ? "টার্মিনাল বন্ধ" : "টার্মিনাল খোলা"} tone={closed ? "paper" : "green"} />

        {event ? (
          <g>
            <circle cx={LAPTOP.x} cy={LAPTOP.y - 112} r={13} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 148} en="build turns red" bn="build লাল হয়" />
          </g>
        ) : time ? (
          <g>
            <Glyph name="clock" x={LAPTOP.x} y={LAPTOP.y - 118} size={30} />
            <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 148} en={`now ${time}`} bn={`এখন ${time}`} />
          </g>
        ) : null}

        <IsoCube x={SCHED.x} y={SCHED.y} w={SCHED.w} tone="blue" icon="db" dim={!stored || event} lines={[<SvgT key="a" en="Scheduler" bn="শিডিউলার" />, <SvgT key="b" en={stored ? "1 task" : "empty"} bn={stored ? "১টি টাস্ক" : "খালি"} />]} />
        {stored && !event && !fired && !lost ? <Pill className="dts-hop" x={SCHED.x} y={SCHED.y - SCHED.w * 1.155 - 18} en="due 16:00" bn="নির্ধারিত 16:00" /> : null}
        {fired ? <Pill className="dts-hop" x={SCHED.x} y={SCHED.y + 112} en="task deleted" bn="টাস্ক মুছে গেছে" tone="green" /> : null}
        {lost ? <Pill className="dts-hop" x={SCHED.x} y={SCHED.y + 112} en="not fired" bn="চলেনি" /> : null}

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone={isBusy ? "yellow" : "violet"} icon="server" dim={closed} lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en={closed ? "stopped" : isBusy ? "Busy" : "Idle"} bn={closed ? "থেমে আছে" : isBusy ? "ব্যস্ত" : "ফাঁকা"} />]} />
        {isBusy ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y - CLAUDE.w * 1.155 - 18} en={`busy ${busy} min`} bn={`ব্যস্ত ${busy} min`} /> : null}
        {fired && delay !== null ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + 105} en={`late by ${delay} min`} bn={`দেরি ${delay} min`} tone="green" /> : null}
        {event ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + 105} en="no clock, an event" bn="ঘড়ি নয়, ঘটনা" /> : null}

        {showBar ? (
          <g>
            <text x={BAR.x0} y={BAR.y - 12} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="minutes after 16:00 →" bn="16:00-এর পরের মিনিট →" />
            </text>
            <rect x={BAR.x0} y={BAR.y} width={BAR.w} height={16} rx={8} fill="#efe4d2" stroke="#46413b" strokeWidth={1.5} />
            {!closed && step >= 2 ? <rect x={BAR.x0} y={BAR.y} width={Math.max(busyX - BAR.x0, 0)} height={16} rx={8} fill="#e0b040" stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "width 200ms ease" }} /> : null}
            <line x1={BAR.x0} y1={BAR.y - 6} x2={BAR.x0} y2={BAR.y + 24} stroke="#1d1b18" strokeWidth={3} />
            {fired ? <circle cx={busyX} cy={BAR.y + 8} r={9} fill="#4f9a58" stroke="#1d1b18" strokeWidth={2} /> : null}
            {fired ? <Pill className="dts-hop" x={pillX} y={BAR.y - 30} en={`fires ${fireClock(live)}`} bn={`চলে ${fireClock(live)}`} tone="green" /> : null}
            {lost ? (
              <g>
                <text x={BAR.x0 + 22} y={BAR.y + 13} textAnchor="middle" fontSize="18" fontWeight="800" fill="#d0683a">✗</text>
                <Pill className="dts-hop" x={330} y={BAR.y - 30} en="never fires" bn="কখনো চলে না" />
              </g>
            ) : null}
            <text x={BAR.x0} y={BAR.y + 44} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="16:00 due" bn="16:00 নির্ধারিত" />
            </text>
            <text x={BAR.x0 + BAR.w} y={BAR.y + 44} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="17:00" bn="17:00" />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="Busy minutes" bn="ব্যস্ত মিনিট" /> · {busy}
          </span>
          <input
            type="range"
            min={0}
            max={MAX_BUSY}
            step={5}
            value={busy}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBusy(v);
              onLive({ busy: v, closed: closedSwitch });
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={closedSwitch}
          aria-label={closedLabel}
          onClick={() => {
            setClosedSwitch(!closedSwitch);
            onLive({ busy, closed: !closedSwitch });
          }}
        >
          {closedSwitch ? <T en="Terminal closed" bn="টার্মিনাল বন্ধ" /> : <T en="Close the terminal" bn="টার্মিনাল বন্ধ করুন" />}
        </button>
      </div>
    </div>
  );
}
