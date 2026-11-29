"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BALANCE,
  END_STEP,
  MAX_AMOUNT,
  MIN_AMOUNT,
  ROWS_PER_SEND,
  STEP_AMOUNT,
  WRITE_STEP,
  balanceAtStep,
  clampAmount,
  covers,
  feeFor,
  ledgerRows,
  lockedAtStep,
  rowsAtStep,
  totalDebit,
  DEFAULT_AMOUNT,
  type RowId,
} from "@/lib/visuals/case-codebase-send-money";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 360 };
const API = { x: 350, y: 255, w: 58 };
const DB = { x: 640, y: 185, w: 58 };
const ROW_X = 640;
const ROW_Y: Record<RowId, number> = { sender: 335, receiver: 371, system: 407 };
const INK = "#1d1b18";
const REQUEST = "#d0683a";
const RESPONSE = "#4f9a58";

const LAPTOP_C: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
const API_C: readonly [number, number] = [API.x, API.y];
const DB_C: readonly [number, number] = [DB.x, DB.y];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

const L1A = anchor(LAPTOP_C, API_C, 62);
const L1B = anchor(API_C, LAPTOP_C, API.w + 10);
const L2A = anchor(API_C, DB_C, API.w + 10);
const L2B = anchor(DB_C, API_C, DB.w + 10);

function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
}
const MID1 = midOf(L1A, L1B);
const MID2 = midOf(L2A, L2B);

const pillWidth = (en: string, bn: string) => Math.max(en.length, bn.length) * 7.4 + 24;

/** A small padlock. Closed (shackle down) while the sender row is locked, open otherwise. */
function Lock({ x, y, locked }: { x: number; y: number; locked: boolean }) {
  const colour = locked ? REQUEST : "#8a8174";
  return (
    <g transform={`translate(${x} ${y})`} opacity={locked ? 1 : 0.6}>
      <circle r="21" fill="#fffaf2" stroke={INK} strokeWidth="2" />
      <path d={locked ? "M-6 -3V-8a6 6 0 0 1 12 0V-3" : "M-6 -3V-8a6 6 0 0 1 11-3"} fill="none" stroke={colour} strokeWidth="2.6" strokeLinecap="round" />
      <rect x="-9" y="-3" width="18" height="13" rx="3" fill={locked ? "#f0c460" : "#e3d8c8"} stroke={INK} strokeWidth="2" />
      <circle cy="3.5" r="1.8" fill={INK} />
    </g>
  );
}

/** A round mark: tick when the send commits, cross when it fails. */
function Mark({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  const colour = ok ? RESPONSE : REQUEST;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill="#fffaf2" stroke={colour} strokeWidth="3" />
      <path d={ok ? "M-6 0L-2 4.500L6.500 -5" : "M-5.500 -5.500L5.500 5.500M5.500 -5.500L-5.500 5.500"} fill="none" stroke={colour} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

type Note = { en: string; bn: string };

function apiNote(step: number, amount: number): Note | null {
  const total = totalDebit(amount);
  const ok = covers(amount);
  if (step === 0) return { en: `input ok · fee ${feeFor(amount)} Tk`, bn: `ইনপুট ঠিক · ফি ${feeFor(amount)} Tk` };
  if (step === 1) return { en: "token + accounts ok", bn: "টোকেন + account ঠিক" };
  if (step === 2) return { en: "sender balance read", bn: "প্রেরকের ব্যালেন্স পড়া" };
  if (step === 3) return { en: "limits ok", bn: "সীমা ঠিক" };
  if (step === 4) return ok ? { en: `${total} ≤ ${BALANCE} · covered`, bn: `${total} ≤ ${BALANCE} · কুলাবে` } : { en: `${total} > ${BALANCE} · too low`, bn: `${total} > ${BALANCE} · কম` };
  if (step === WRITE_STEP) return ok ? { en: "writing 3 rows", bn: "3টি row লেখা" } : { en: "no row to write", bn: "লেখার row নেই" };
  return ok ? { en: "commit", bn: "commit" } : { en: "rollback", bn: "রোলব্যাক" };
}

function dbNote(step: number, amount: number): Note | null {
  if (step === 6) return covers(amount) ? { en: "committed", bn: "commit হলো" } : { en: "rolled back", bn: "রোলব্যাক হলো" };
  if (lockedAtStep(step)) return { en: "transaction open", bn: "transaction খোলা" };
  return null;
}

/** Send Money: nine checks and writes inside one transaction, and a slider for the amount. */
export function CaseCodebaseSendMoneyStage({ step, reduced, onLive }: StageProps) {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const ok = covers(amount);
  const fee = feeFor(amount);
  const total = totalDebit(amount);
  const end = step >= END_STEP;
  const written = step >= WRITE_STEP;
  const rows = rowsAtStep(step, amount);
  const balance = balanceAtStep(step, amount);
  const locked = lockedAtStep(step);
  const note = apiNote(step, amount);
  const dNote = dbNote(step, amount);
  const label = useBn("Send Money: one request, one transaction, three ledger rows", "Send Money: একটি অনুরোধ, একটি transaction, লেজারের তিনটি row");
  const groupLabel = useBn("Amount to send", "পাঠানোর পরিমাণ");
  const sliderLabel = useBn("Amount in Tk", "Tk-তে পরিমাণ");

  const apiActive = step === 0 || step === 1 || step === 3 || step === 4;
  const dbActive = step === 2 || step === WRITE_STEP;
  const link1State = end ? (ok ? "response" : "skipped") : "request";
  const link2State = step < 2 ? "idle" : end ? (ok ? "response" : "skipped") : "request";
  const dotOnLink1 = !reduced && (step <= 1 || (end && ok));
  const dotOnLink2 = !reduced && ((step >= 2 && step < END_STEP) || (end && ok));
  const rowLine = (id: RowId, debit: number, credit: number): Note => {
    if (id === "sender") return { en: `sender debit ${debit}`, bn: `প্রেরক debit ${debit}` };
    if (id === "receiver") return { en: `receiver credit ${credit}`, bn: `গ্রহীতা credit ${credit}` };
    return { en: `SYSTEM fee credit ${credit}`, bn: `SYSTEM ফি credit ${credit}` };
  };
  const countNote: Note | null = !written
    ? null
    : end
      ? ok
        ? { en: `${ROWS_PER_SEND} rows committed`, bn: `${ROWS_PER_SEND}টি row commit হলো` }
        : { en: `rollback · ${rows} rows saved`, bn: `রোলব্যাক · ${rows}টি row` }
      : ok
        ? { en: `${ROWS_PER_SEND} rows written`, bn: `${ROWS_PER_SEND}টি row লেখা` }
        : { en: `${rows} rows written`, bn: `${rows}টি row লেখা` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={apiActive} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={dbActive} />

        <Link id="sm-link-api" from={L1A} to={L1B} state={link1State} />
        <Link id="sm-link-db" from={L2A} to={L2B} state={link2State} />
        {dotOnLink1 ? <Traveller path={linkPath(L1A, L1B)} reverse={end} colour={end ? RESPONSE : REQUEST} /> : null}
        {dotOnLink2 ? <Traveller path={linkPath(L2A, L2B)} reverse={end} colour={end ? RESPONSE : REQUEST} /> : null}
        <Pill className="dts-hop" x={MID1[0]} y={MID1[1]} en={`${amount} Tk`} bn={`${amount} Tk`} />
        {step >= 2 ? <Pill className="dts-hop" x={MID2[0]} y={MID2[1]} en="FOR UPDATE" bn="FOR UPDATE" tone={locked ? "paper" : "green"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 88} en="sender · web app" bn="প্রেরক · web app" tone="green" />

        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="server" active={apiActive} lines={[<SvgT key="a" en="Send Money" bn="Send Money" />, <SvgT key="b" en="API" bn="API" />]} />
        {note ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={note.en} bn={note.bn} tone={step >= 4 && ok && step !== WRITE_STEP ? "green" : "paper"} /> : null}
        {step >= 4 ? <Mark x={API.x - API.w - 24} y={API.y - 44} ok={ok} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={API.x} y={API.y + 122} en={`balance ${balance} Tk`} bn={`ব্যালেন্স ${balance} Tk`} tone={end && ok ? "green" : "paper"} /> : null}
        {step >= 4 ? <Pill className="dts-hop" x={API.x} y={API.y + 158} en={`needs ${total} Tk`} bn={`লাগবে ${total} Tk`} /> : null}

        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="blue" icon="db" active={dbActive} lines={[<SvgT key="a" en="MySQL" bn="MySQL" />, <SvgT key="b" en="Transactions" bn="Transactions" />]} />
        <Lock x={DB.x + DB.w + 40} y={DB.y - 14} locked={locked} />
        {dNote ? <Pill className="dts-hop" x={DB.x} y={DB.y - DB.w * 1.155 - 18} en={dNote.en} bn={dNote.bn} tone={end && ok ? "green" : "paper"} /> : null}

        {ledgerRows(amount).map((r) => {
          const text = rowLine(r.id, r.debit, r.credit);
          const w = pillWidth(text.en, text.bn);
          const solid = written && ok;
          const struck = written && !ok;
          return (
            <g key={r.id} opacity={solid ? 1 : 0.28}>
              <Pill className="dts-hop" x={ROW_X} y={ROW_Y[r.id]} en={text.en} bn={text.bn} tone={end && ok ? "green" : "paper"} />
              {struck ? <line x1={ROW_X - w / 2 - 4} y1={ROW_Y[r.id]} x2={ROW_X + w / 2 + 4} y2={ROW_Y[r.id]} stroke={REQUEST} strokeWidth="3" strokeLinecap="round" /> : null}
            </g>
          );
        })}
        {countNote ? <Pill className="dts-hop" x={ROW_X} y={455} en={countNote.en} bn={countNote.bn} tone={end && ok ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="Amount" bn="পরিমাণ" />: <strong>{amount} Tk</strong>
          </span>
          <input
            type="range"
            min={MIN_AMOUNT}
            max={MAX_AMOUNT}
            step={STEP_AMOUNT}
            value={amount}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampAmount(Number(e.target.value));
              setAmount(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
