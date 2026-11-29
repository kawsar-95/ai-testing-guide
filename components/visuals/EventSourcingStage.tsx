"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  heldSeats,
  lastSnapshotPos,
  N_DEFAULT,
  N_MAX,
  N_MIN,
  N_STEP,
  replayCount,
  shortStream,
  snapshotCount,
  skippedCount,
  TOTAL_EVENTS,
  type EventKind,
} from "@/lib/visuals/event-sourcing";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BAR_X0 = 220;
const BAR_LEN = 460;
const SKEW = 14;
const TOP_Y = 246;
const FRONT_Y = 264;
const BLOCK_Y = 246;
const slotX = (i: number) => 330 + i * 70;

const HANDLER_A = { x: 130, y: 150, w: 48 };
const HANDLER_B = { x: 690, y: 150, w: 48 };
const LAPTOP = { x: 450, y: 410 };

const r2 = (v: number) => Math.round(v * 100) / 100;
const barX = (pos: number) => r2(BAR_X0 + (pos / TOTAL_EVENTS) * BAR_LEN);

const KIND_FILL: Record<EventKind, { top: string; side: string }> = {
  row: { top: "#e8f1fb", side: "#9dbde4" },
  reserved: { top: "#eaf4d8", side: "#a9d08a" },
  canceled: { top: "#fbd9c6", side: "#f0a37f" },
};

/** Where a link starts or ends: on the edge of a handler cube. */
function edge(cx: number, cy: number, r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [r2(cx + (dx / len) * r), r2(cy + (dy / len) * r)];
}

/** One small event block: a little isometric box on the stream. */
function EventBlock({ x, kind, active }: { x: number; kind: EventKind; active: boolean }) {
  const y = BLOCK_Y;
  const w = 20;
  const hh = 10;
  const d = 14;
  const c = KIND_FILL[kind];
  const stroke = active ? 3 : 2;
  return (
    <g>
      <polygon points={`${x - w},${y} ${x},${y + hh} ${x},${y + hh + d} ${x - w},${y + d}`} fill={c.side} stroke="#46413b" strokeWidth={stroke} strokeLinejoin="round" />
      <polygon points={`${x},${y + hh} ${x + w},${y} ${x + w},${y + d} ${x},${y + hh + d}`} fill={c.side} stroke="#46413b" strokeWidth={stroke} strokeLinejoin="round" />
      <polygon points={`${x},${y + hh} ${x + w},${y} ${x + w},${y + d} ${x},${y + hh + d}`} fill="#503c23" opacity="0.12" />
      <polygon points={`${x},${y - hh} ${x + w},${y} ${x},${y + hh} ${x - w},${y}`} fill={c.top} stroke="#46413b" strokeWidth={stroke} strokeLinejoin="round" />
    </g>
  );
}

/** A part of the top face of the stream bar, from fraction a to b of its length. */
function segment(a: number, b: number, fill: string, key: string) {
  const xa = barX(a * TOTAL_EVENTS);
  const xb = barX(b * TOTAL_EVENTS);
  return <polygon key={key} points={`${r2(xa + SKEW)},${TOP_Y} ${r2(xb + SKEW)},${TOP_Y} ${xb},${FRONT_Y} ${xa},${FRONT_Y}`} fill={fill} />;
}

/** The eventstream, the command handlers, and the state they build: rebuilt by replay, with snapshots. */
export function EventSourcingStage({ step, reduced, onLive }: StageProps) {
  const [n, setN] = useState(N_DEFAULT);
  const label = useBn("An eventstream, a command handler that replays it, and the state it builds", "একটা ইভেন্টস্ট্রিম, তা রিপ্লে করা কমান্ড হ্যান্ডলার এবং তৈরি হওয়া স্টেট");
  const sliderGroup = useBn("Snapshot interval", "স্ন্যাপশটের ব্যবধান");
  const sliderLabel = useBn("Snapshot every N events, 0 means off", "প্রতি N ইভেন্টে স্ন্যাপশট, 0 মানে বন্ধ");

  const blocks = shortStream(step);
  const longStream = step >= 4;
  const snaps = step >= 5 ? snapshotCount(n) : 0;
  const lastPos = step >= 5 ? lastSnapshotPos(n) : 0;
  const replay = replayCount(step, n);
  const skipped = skippedCount(step, n);
  const held = heldSeats(step);
  const handlerOn = step >= 2;
  const reading = step === 2 || step === 4 || step === 6;
  const clashing = step === 7;
  const stateLive = step === 2 || step === 3 || step === 6 || step === 7;

  const aFrom = edge(HANDLER_A.x, HANDLER_A.y, HANDLER_A.w + 12, [BAR_X0 + 30, 255]);
  const aTo: readonly [number, number] = [BAR_X0 + 24, 252];
  const bFrom = edge(HANDLER_B.x, HANDLER_B.y, HANDLER_B.w + 12, [BAR_X0 + BAR_LEN - 30, 255]);
  const bTo: readonly [number, number] = [BAR_X0 + BAR_LEN - 6, 252];
  const aPath = linkPath(aFrom, aTo);
  const stateFrom: readonly [number, number] = [LAPTOP.x, 284];
  const stateTo: readonly [number, number] = [LAPTOP.x, 336];
  const statePath = linkPath(stateFrom, stateTo, 0);

  const aboveEn = step === 0 ? "CRUD: new value replaces old"
    : step === 1 ? "append: SeatsReserved"
    : step === 2 ? `replay: ${replay} events`
    : step === 3 ? "ReservationCanceled"
    : step === 4 ? `${TOTAL_EVENTS} events: replay all`
    : step === 5 ? (n > 0 ? `snapshot every ${n} events` : "snapshots off")
    : step === 6 ? `replay ${replay} of ${TOTAL_EVENTS}`
    : `both read ${TOTAL_EVENTS} events`;
  const aboveBn = step === 0 ? "CRUD: নতুন মান পুরোনোকে সরায়"
    : step === 1 ? "যোগ: SeatsReserved"
    : step === 2 ? `রিপ্লে: ${replay}টা ইভেন্ট`
    : step === 3 ? "ReservationCanceled"
    : step === 4 ? `${TOTAL_EVENTS}টা ইভেন্ট: সব রিপ্লে`
    : step === 5 ? (n > 0 ? `প্রতি ${n} ইভেন্টে স্ন্যাপশট` : "স্ন্যাপশট বন্ধ")
    : step === 6 ? `${TOTAL_EVENTS}-এর ${replay}টা রিপ্লে`
    : `দুজনই ${TOTAL_EVENTS}টা পড়ে`;
  const belowEn = step === 0 ? "old value: lost"
    : step === 1 ? "events never change"
    : step === 2 ? "rehydration"
    : step === 3 ? "old event stays"
    : step === 4 ? "long stream: slow"
    : step === 5 ? `${snaps} snapshots saved`
    : step === 6 ? `skipped: ${skipped}`
    : "reload, check, retry";
  const belowBn = step === 0 ? "পুরোনো মান: হারিয়ে গেছে"
    : step === 1 ? "ইভেন্ট বদলায় না"
    : step === 2 ? "রিহাইড্রেশন"
    : step === 3 ? "পুরোনো ইভেন্ট থাকে"
    : step === 4 ? "লম্বা স্ট্রিম: ধীর"
    : step === 5 ? `${snaps}টা স্ন্যাপশট সংরক্ষিত`
    : step === 6 ? `বাদ: ${skipped}`
    : "আবার লোড, যাচাই, চেষ্টা";
  const stateEn = held !== null ? `held: ${held}` : "state rebuilt";
  const stateBn = held !== null ? `ধরা: ${held}` : "স্টেট তৈরি";
  const showBelow = step !== 5 || n > 0;

  const ticks: number[] = [];
  if (step >= 5 && n > 0) for (let p = n; p <= TOTAL_EVENTS; p += n) ticks.push(p);
  const flagX = barX(lastPos);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={HANDLER_A.x} y={HANDLER_A.y + HANDLER_A.w * 0.75} w={HANDLER_A.w * 1.55} active={handlerOn && reading} />
        {clashing ? <Tile x={HANDLER_B.x} y={HANDLER_B.y + HANDLER_B.w * 0.75} w={HANDLER_B.w * 1.55} /> : null}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={stateLive} />

        {/* the eventstream: a slab with blocks (steps 0-3) or a proportional bar (steps 4-7) */}
        <polygon points={`${BAR_X0 + SKEW},${TOP_Y} ${BAR_X0 + BAR_LEN + SKEW},${TOP_Y} ${BAR_X0 + BAR_LEN},${FRONT_Y} ${BAR_X0},${FRONT_Y}`} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
        <polygon points={`${BAR_X0},${FRONT_Y} ${BAR_X0 + BAR_LEN},${FRONT_Y} ${BAR_X0 + BAR_LEN},${FRONT_Y + 14} ${BAR_X0},${FRONT_Y + 14}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={`${BAR_X0 + BAR_LEN},${FRONT_Y} ${BAR_X0 + BAR_LEN + SKEW},${TOP_Y} ${BAR_X0 + BAR_LEN + SKEW},${TOP_Y + 14} ${BAR_X0 + BAR_LEN},${FRONT_Y + 14}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={`${BAR_X0 + SKEW},${TOP_Y} ${BAR_X0 + BAR_LEN + SKEW},${TOP_Y} ${BAR_X0 + BAR_LEN},${FRONT_Y} ${BAR_X0},${FRONT_Y}`} fill="#f4ece0" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        {longStream ? (
          <g>
            {lastPos > 0 && step >= 6 ? segment(0, lastPos / TOTAL_EVENTS, "#cfe3b2", "kept") : null}
            {segment(step >= 6 ? lastPos / TOTAL_EVENTS : 0, 1, "#f0a37f", "replay")}
            {ticks.map((p) => {
              const x = barX(p);
              return <line key={p} x1={r2(x + SKEW)} y1={TOP_Y} x2={x} y2={FRONT_Y} stroke="#46413b" strokeWidth="1" opacity="0.55" />;
            })}
            {lastPos > 0 ? (
              <g>
                <line x1={r2(flagX + SKEW / 2)} y1={255} x2={r2(flagX + SKEW / 2)} y2={222} stroke="#46413b" strokeWidth="2" strokeLinecap="round" />
                <polygon points={`${r2(flagX + SKEW / 2)},222 ${r2(flagX + SKEW / 2 + 18)},229 ${r2(flagX + SKEW / 2)},236`} fill="#d0683a" stroke="#46413b" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>
        ) : (
          blocks.map((kind, i) => <EventBlock key={`${kind}-${i}`} x={step === 0 ? 450 : slotX(i)} kind={kind} active={i === blocks.length - 1 && (step === 1 || step === 3 || step === 0)} />)
        )}
        {step === 3 ? <path d={`M${slotX(3) - 6} 232Q${(slotX(3) + slotX(2)) / 2 - 6} 214 ${slotX(2) + 6} 232`} fill="none" stroke="#d0683a" strokeWidth="2.4" strokeLinecap="round" markerEnd="url(#dts-arrow-rust)" /> : null}

        {/* links: handler to stream, stream to state */}
        <Link id="es-link-a" from={aFrom} to={aTo} state={!handlerOn ? "idle" : clashing ? "request" : reading ? "request" : "idle"} />
        {handlerOn && !reduced && (reading || clashing) ? <Traveller path={aPath} reverse={reading} colour="#d0683a" /> : null}
        {clashing ? <Link id="es-link-b" from={bFrom} to={bTo} state="skipped" /> : null}
        <Link id="es-link-state" from={stateFrom} to={stateTo} state="response" bend={0} />
        {!reduced && stateLive ? <Traveller path={statePath} colour="#4f9a58" /> : null}

        <IsoCube x={HANDLER_A.x} y={HANDLER_A.y} w={HANDLER_A.w} tone="yellow" icon="server" active={handlerOn && (reading || clashing)} dim={!handlerOn} lines={[<SvgT key="a" en="Command" bn="কমান্ড" />, <SvgT key="b" en="handler" bn="হ্যান্ডলার" />]} />
        {clashing ? <IsoCube x={HANDLER_B.x} y={HANDLER_B.y} w={HANDLER_B.w} tone="violet" icon="server" lines={[<SvgT key="a" en="Second" bn="দ্বিতীয়" />, <SvgT key="b" en="handler" bn="হ্যান্ডলার" />]} /> : null}
        {clashing ? <Pill className="dts-hop" x={HANDLER_A.x} y={HANDLER_A.y + HANDLER_A.w * 1.155 + 24} en="append accepted" bn="অ্যাপেন্ড সফল" tone="green" /> : null}
        {clashing ? <Pill className="dts-hop" x={HANDLER_B.x} y={HANDLER_B.y + HANDLER_B.w * 1.155 + 24} en="append rejected" bn="অ্যাপেন্ড বাতিল" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={stateLive} />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 74} en={stateEn} bn={stateBn} tone="green" />

        <Pill className="dts-hop" x={450} y={196} en={aboveEn} bn={aboveBn} />
        {showBelow ? <Pill className="dts-hop" x={step === 5 ? 610 : 300} y={308} en={belowEn} bn={belowBn} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Snapshot every N events (0 = off)" bn="প্রতি N ইভেন্টে স্ন্যাপশট (0 = বন্ধ)" />: <strong>{n}</strong>
          </span>
          <input
            type="range"
            min={N_MIN}
            max={N_MAX}
            step={N_STEP}
            value={n}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setN(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
