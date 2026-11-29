"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BLOCKS, blockRan, callerStep, callerValue, promiseState, status, type BlockName } from "@/lib/visuals/javascript-async-await";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, Tile, Traveller, SvgT, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Text = { en: string; bn: string };

const LAPTOP = { x: 120, y: 340 };
const FUNC = { x: 390, y: 250, w: 60 };
const API = { x: 680, y: 250, w: 55 };
const LAPTOP_C: Pt = [LAPTOP.x, LAPTOP.y - 20];
const FUNC_C: Pt = [FUNC.x, FUNC.y];
const API_C: Pt = [API.x, API.y];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}
function mid(a: Pt, b: Pt): Pt {
  return [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
}

const BLOCK_X: Record<BlockName, number> = { try: 290, catch: 400, finally: 510 };

/** What getEcho says at this step. */
function funcNote(step: number, ok: boolean): Text | null {
  if (step === 1) return { en: "try: calls fetch", bn: "try: fetch ডাকে" };
  if (step === 2) return { en: "paused at await", bn: "await-এ থেমে আছে" };
  if (step === 3) return ok ? { en: "reply OK: goes on", bn: "উত্তর OK: এগোয়" } : { en: "!ok: throws error", bn: "!ok: error throw" };
  if (step === 4) return ok ? { en: "returns sdet", bn: "sdet ফেরত দেয়" } : { en: "catch: log, throw", bn: "catch: লগ, throw" };
  if (step >= 5) return { en: "finally runs", bn: "finally চলে" };
  return null;
}

/** What the test (the caller) holds at this step. */
function callerNote(step: number, awaited: boolean, value: string | null): Text | null {
  if (step === 0) return { en: "calls getEcho('sdet')", bn: "getEcho('sdet') ডাকে" };
  if (value === null) return awaited ? { en: "waits: await", bn: "অপেক্ষা: await" } : null;
  if (value === "Promise") return { en: "holds: Promise", bn: "হাতে: Promise" };
  if (value === "error") return { en: "await throws error", bn: "await error দেয়" };
  return { en: `holds: ${value}`, bn: `হাতে: ${value}` };
}

/** One async call, with a switch for the API reply and a switch for the await. */
export function JavascriptAsyncAwaitStage({ step, reduced, onLive }: StageProps) {
  const [ok, setOk] = useState(true);
  const [awaited, setAwaited] = useState(true);
  const state = promiseState(step, ok);
  const value = callerValue(step, { ok, awaited });
  const gotStep = callerStep(awaited);
  const gotten = step >= gotStep;
  const label = useBn("An async call: promise, await, try, catch and finally", "একটা async কল: promise, await, try, catch ও finally");
  const apiGroup = useBn("API reply", "API-র উত্তর");
  const awaitGroup = useBn("The await", "await");
  const apiOk = useBn("API succeeds", "API সফল");
  const apiFail = useBn("API fails", "API ব্যর্থ");
  const awaitOn = useBn("await present", "await আছে");
  const awaitOff = useBn("await missing", "await নেই");

  const a1 = anchor(LAPTOP_C, 62, FUNC_C);
  const b1 = anchor(FUNC_C, 70, LAPTOP_C);
  const a2 = anchor(FUNC_C, 70, API_C);
  const b2 = anchor(API_C, 65, FUNC_C);
  const m1 = mid(a1, b1);
  const m2 = mid(a2, b2);
  const p1 = linkPath(a1, b1);
  const p2 = linkPath(a2, b2);

  const link1State = step === 0 ? "request" : gotten ? "response" : "idle";
  const link2State = step < 1 ? "idle" : step < 3 ? "request" : ok ? "response" : "request";
  const dot1 = !reduced && (step === 0 || step === gotStep || step === 6);
  const dot1Back = step !== 0;
  const dot2 = !reduced && step >= 1 && step <= 3;
  const dot2Back = step === 3;

  const link1Pill: Text | null = step === 0 ? { en: "call", bn: "কল" } : gotten ? (value === "Promise" ? { en: "Promise", bn: "Promise" } : value === "error" ? { en: "error", bn: "ত্রুটি" } : { en: `${value}`, bn: `${value}` }) : null;
  const link2Pill: Text | null = step < 1 ? null : step < 3 ? { en: "fetch", bn: "fetch" } : ok ? { en: `${status(true)} OK`, bn: `${status(true)} OK` } : { en: `${status(false)} error`, bn: `${status(false)} ত্রুটি` };
  const fNote = funcNote(step, ok);
  const cNote = callerNote(step, awaited, value);
  const promiseText: Text | null = state === "none" ? null : { en: `promise: ${state}`, bn: `প্রমিস: ${state}` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 6} />
        <Tile x={FUNC.x} y={FUNC.y + FUNC.w * 0.75} w={FUNC.w * 1.55} active={step >= 1 && step <= 5 && step !== 3} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 3} />

        <Link id="jsaa-link-call" from={a1} to={b1} state={link1State} />
        <Link id="jsaa-link-fetch" from={a2} to={b2} state={link2State} />
        {dot1 ? <Traveller path={dot1Back ? linkPath(a1, b1) : p1} reverse={dot1Back} colour={step === 0 ? "#d0683a" : value === "error" ? "#d0683a" : "#4f9a58"} /> : null}
        {dot2 ? <Traveller path={p2} reverse={dot2Back} colour={dot2Back && ok ? "#4f9a58" : "#d0683a"} /> : null}
        {link1Pill ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en={link1Pill.en} bn={link1Pill.bn} tone={value === "sdet" ? "green" : "paper"} /> : null}
        {link2Pill ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en={link2Pill.en} bn={link2Pill.bn} tone={step >= 3 && ok ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="your test" bn="আপনার টেস্ট" tone="green" />
        {cNote ? <Pill className="dts-hop" x={LAPTOP.x} y={235} en={cNote.en} bn={cNote.bn} tone={value === "sdet" ? "green" : "paper"} /> : null}

        <IsoCube x={FUNC.x} y={FUNC.y} w={FUNC.w} tone="yellow" icon="steps" active={step >= 1 && step <= 5 && step !== 3} dim={step < 1} lines={[<SvgT key="a" en="getEcho()" bn="getEcho()" />, <SvgT key="b" en="async function" bn="async ফাংশন" />]} />
        {promiseText ? <Pill className="dts-hop" x={FUNC.x} y={150} en={promiseText.en} bn={promiseText.bn} tone={state === "fulfilled" ? "green" : "paper"} /> : null}
        {fNote ? <Pill className="dts-hop" x={FUNC.x} y={FUNC.y + FUNC.w * 1.155 + 26} en={fNote.en} bn={fNote.bn} /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="blue" icon="globe" active={step === 3} dim={step < 1} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="postman-echo" bn="postman-echo" />]} />

        {BLOCKS.map((b) => (
          <Pill key={b} className="dts-hop" x={BLOCK_X[b]} y={455} en={b} bn={b} tone={blockRan(b, step, ok) ? "green" : "paper"} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={apiGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={ok} aria-label={apiOk} onClick={() => { setOk(true); onLive({ ok: true, awaited }); }}>
          <T en="API succeeds" bn="API সফল" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!ok} aria-label={apiFail} onClick={() => { setOk(false); onLive({ ok: false, awaited }); }}>
          <T en="API fails" bn="API ব্যর্থ" />
        </button>
      </div>
      <div className="dts-controls" role="group" aria-label={awaitGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={awaited} aria-label={awaitOn} onClick={() => { setAwaited(true); onLive({ ok, awaited: true }); }}>
          <T en="await present" bn="await আছে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!awaited} aria-label={awaitOff} onClick={() => { setAwaited(false); onLive({ ok, awaited: false }); }}>
          <T en="await missing" bn="await নেই" />
        </button>
      </div>
    </div>
  );
}
