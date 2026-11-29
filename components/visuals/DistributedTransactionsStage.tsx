"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_FAIL,
  STORES,
  STORE_COUNT,
  committedToUndo,
  compensationsRun,
  isSaga,
  isTwoPhase,
  locksHeld,
  storeState,
  type StoreId,
  type StoreState,
} from "@/lib/visuals/distributed-transactions";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; w: number; name: { en: string; bn: string } };

const POS: Record<StoreId, Place> = {
  order: { x: 150, y: 330, tone: "yellow", w: 56, name: { en: "1 · Order", bn: "1 · অর্ডার" } },
  payment: { x: 400, y: 350, tone: "blue", w: 56, name: { en: "2 · Payment", bn: "2 · পেমেন্ট" } },
  stock: { x: 650, y: 330, tone: "violet", w: 56, name: { en: "3 · Stock", bn: "3 · স্টক" } },
};
const MANAGER = { x: 400, y: 105, w: 48 };

type Pt = readonly [number, number];

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(centre: Pt, w: number, toward: Pt): Pt {
  const dx = toward[0] - centre[0];
  const dy = toward[1] - centre[1];
  const len = Math.hypot(dx, dy) || 1;
  const r = w + 10;
  return [Math.round(centre[0] + (dx / len) * r), Math.round(centre[1] + (dy / len) * r)];
}

const MANAGER_C: Pt = [MANAGER.x, MANAGER.y];
const centreOf = (id: StoreId): Pt => [POS[id].x, POS[id].y];

const STATE_PILL: Record<Exclude<StoreState, "idle">, { en: string; bn: string; green: boolean }> = {
  prepared: { en: "prepared", bn: "প্রস্তুত", green: false },
  refused: { en: "cannot prepare", bn: "প্রস্তুত নয়", green: false },
  rolledback: { en: "rolled back", bn: "রোলব্যাক", green: true },
  committed: { en: "committed", bn: "কমিট", green: true },
  rejected: { en: "rejected", bn: "প্রত্যাখ্যাত", green: false },
  compensated: { en: "compensated", bn: "আন্ডু (undo)", green: true },
};

/** What the manager says at a step. */
function managerNote(step: number): { en: string; bn: string } | null {
  if (step === 0) return { en: "one business action", bn: "একটা বিজনেস কাজ" };
  if (step === 1) return { en: "PREPARE TRANSACTION", bn: "PREPARE পাঠায়" };
  if (step === 2) return { en: "ROLLBACK PREPARED", bn: "ROLLBACK PREPARED চালায়" };
  if (step === 3) return { en: "manager is down", bn: "ম্যানেজার বন্ধ" };
  return { en: "local commits only", bn: "শুধু লোকাল কমিট" };
}

/** The summary pill at the bottom of the stage, with numbers from the rules. */
function summary(step: number, fail: number): { en: string; bn: string; green: boolean } | null {
  if (step === 2) return { en: "nothing half done", bn: "কিছুই আধখেঁচড়া নয়", green: true };
  if (step === 3) return { en: `${locksHeld(step, fail)} locks stay held`, bn: `${locksHeld(step, fail)}টি লক থেকে যায়`, green: false };
  if (step === 5) {
    const n = committedToUndo(step, fail);
    return n === 0 ? { en: "no earlier step committed", bn: "আগের ধাপ কমিট হয়নি", green: false } : { en: `${n} committed steps to undo`, bn: `${n}টি কমিট ধাপ আন্ডু বাকি`, green: false };
  }
  if (step === 6) {
    const n = compensationsRun(step, fail);
    return n === 0 ? { en: "nothing to undo", bn: "আন্ডু করার কিছু নেই", green: true } : { en: `${n} compensations ran`, bn: `${n}টি আন্ডু চলেছে`, green: true };
  }
  return null;
}

function Padlock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-5 -2V-6a5 5 0 0 1 10 0V-2" fill="none" stroke="#1d1b18" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="-8" y="-2" width="16" height="12" rx="2.5" fill="#f0c460" stroke="#1d1b18" strokeWidth="2" />
      <circle cx="0" cy="4" r="1.6" fill="#1d1b18" />
    </g>
  );
}

/** Two-phase commit and a saga, side by side in time: pick which store fails. */
export function DistributedTransactionsStage({ step, reduced, onLive }: StageProps) {
  const [fail, setFail] = useState(DEFAULT_FAIL);
  const label = useBn("Two-phase commit and saga across three stores", "তিনটা স্টোর জুড়ে two-phase commit ও saga");
  const controlsLabel = useBn("Failing step", "ব্যর্থ ধাপ");
  const sliderLabel = useBn("Failing step (1 to 3)", "ব্যর্থ ধাপ (1 থেকে 3)");
  const twoPhase = isTwoPhase(step);
  const saga = isSaga(step);
  const managerDead = step === 3;
  const note = managerNote(step);
  const sum = summary(step, fail);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={MANAGER.x} y={MANAGER.y + MANAGER.w * 0.75} w={MANAGER.w * 1.55} active={twoPhase && !managerDead} />
        {STORES.map((id, i) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={storeState(step, i, fail) !== "idle"} />
        ))}

        {twoPhase
          ? STORES.map((id, i) => {
              const state = storeState(step, i, fail);
              const a = anchor(MANAGER_C, MANAGER.w, centreOf(id));
              const b = anchor(centreOf(id), POS[id].w, MANAGER_C);
              const live = !managerDead && step >= 1 && (step === 1 || state === "rolledback");
              const kind = !live ? "idle" : step === 1 ? "request" : "response";
              return (
                <g key={id}>
                  <Link id={`dt-link-m-${id}`} from={a} to={b} state={kind} />
                  {live && !reduced ? <Traveller path={linkPath(a, b)} colour={step === 1 ? "#d0683a" : "#4f9a58"} /> : null}
                </g>
              );
            })
          : null}

        {saga
          ? [0, 1].map((i) => {
              const from = STORES[i];
              const to = STORES[i + 1];
              const used = i < fail - 1;
              const undoing = step === 6;
              const a = anchor(centreOf(from), POS[from].w, centreOf(to));
              const b = anchor(centreOf(to), POS[to].w, centreOf(from));
              const start = undoing ? b : a;
              const end = undoing ? a : b;
              return (
                <g key={from}>
                  <Link id={`dt-link-s-${from}`} from={start} to={end} state={used ? (undoing ? "response" : "request") : "idle"} />
                  {used && !reduced ? <Traveller path={linkPath(start, end)} colour={undoing ? "#4f9a58" : "#d0683a"} /> : null}
                </g>
              );
            })
          : null}

        <IsoCube
          x={MANAGER.x}
          y={MANAGER.y}
          w={MANAGER.w}
          tone="green"
          icon="server"
          dim={saga}
          active={step >= 1 && step <= 2}
          lines={[<SvgT key="a" en="Manager" bn="ম্যানেজার" />]}
        />
        {managerDead ? (
          <path d={`M${MANAGER.x - 26} ${MANAGER.y - 26}L${MANAGER.x + 26} ${MANAGER.y + 26}M${MANAGER.x + 26} ${MANAGER.y - 26}L${MANAGER.x - 26} ${MANAGER.y + 26}`} stroke="#d0683a" strokeWidth="5" strokeLinecap="round" />
        ) : null}
        {note ? <Pill className="dts-hop" x={MANAGER.x + 55 + (Math.max(note.en.length, note.bn.length) * 7.4 + 24) / 2 + 12} y={MANAGER.y} en={note.en} bn={note.bn} tone={managerDead ? "paper" : "green"} /> : null}

        {STORES.map((id, i) => {
          const place = POS[id];
          const state = storeState(step, i, fail);
          const pill = state === "idle" ? null : STATE_PILL[state];
          return (
            <g key={id}>
              <IsoCube x={place.x} y={place.y} w={place.w} tone={place.tone} icon="db" active={state !== "idle"} dim={saga && state === "idle"} lines={[<SvgT key="n" en={place.name.en} bn={place.name.bn} />]} />
              {state === "prepared" ? <Padlock x={place.x + place.w + 2} y={place.y - place.w * 0.58 - 14} /> : null}
              {pill ? <Pill className="dts-hop" x={place.x} y={place.y + place.w * 1.155 + 22} en={pill.en} bn={pill.bn} tone={pill.green ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {sum ? <Pill className="dts-hop" x={400} y={488} en={sum.en} bn={sum.bn} tone={sum.green ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={controlsLabel}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Failing step" bn="ব্যর্থ ধাপ" />: <strong>{fail}</strong> / {STORE_COUNT}
          </span>
          <input
            type="range"
            min={1}
            max={STORE_COUNT}
            step={1}
            value={fail}
            aria-label={sliderLabel}
            onChange={(event) => {
              const value = Number(event.target.value);
              setFail(value);
              onLive(value);
            }}
          />
        </label>
      </div>
    </div>
  );
}
