"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MODES, outcome, SESSION_USER, type Mode } from "@/lib/visuals/stateless-service";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Text2 = { en: string; bn: string };

const round2 = (n: number): number => Math.round(n * 100) / 100;

const LAP = { x: 100, y: 285 };
const LAP_C: Pt = [LAP.x, LAP.y - 20];
const LAP_R = 62;
const S1 = { x: 340, y: 130, w: 52 };
const S2 = { x: 340, y: 390, w: 52 };
const RED = { x: 650, y: 260, w: 56 };

/** A link starts and ends on the edge of a shape, not in its middle. */
function edge(a: Pt, ra: number, b: Pt, rb: number): readonly [Pt, Pt] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [
    [round2(a[0] + (dx / len) * ra), round2(a[1] + (dy / len) * ra)],
    [round2(b[0] - (dx / len) * rb), round2(b[1] - (dy / len) * rb)],
  ];
}

/** The middle of the curve that Link draws (a quadratic with the default bend). */
function curveMid(a: Pt, b: Pt, bend = 0.18): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [round2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), round2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
}

const S1_C: Pt = [S1.x, S1.y];
const S2_C: Pt = [S2.x, S2.y];
const RED_C: Pt = [RED.x, RED.y];
const L1 = edge(LAP_C, LAP_R, S1_C, S1.w + 10);
const L2 = edge(LAP_C, LAP_R, S2_C, S2.w + 10);
const R1 = edge(S1_C, S1.w + 10, RED_C, RED.w + 10);
const R2 = edge(S2_C, S2.w + 10, RED_C, RED.w + 10);

const SESSION: Text2 = { en: `session: user ${SESSION_USER}`, bn: `সেশন: ব্যবহারকারী ${SESSION_USER}` };
const COOKIE: Text2 = { en: "cookie", bn: "কুকি" };
const TOKEN: Text2 = { en: `JWT · user ${SESSION_USER}`, bn: `JWT · টোকেন ${SESSION_USER}` };

type Note = { text: Text2; green: boolean };

/** What Server 1 says above its cube. */
function noteS1(mode: Mode, step: number): Note | null {
  if (step >= 4) return mode === "memory" ? { text: { en: "session lost", bn: "সেশন হারিয়েছে" }, green: false } : { text: { en: "removed", bn: "সরানো হয়েছে" }, green: false };
  if (mode === "memory" && step >= 1) return { text: SESSION, green: true };
  if (mode === "jwt" && step === 1) return { text: { en: "signs the JWT", bn: "JWT সই করে" }, green: true };
  return null;
}

/** What Redis says above its cube. */
function noteRedis(mode: Mode, step: number): Note | null {
  if (mode !== "redis" || step < 1) return null;
  if (step >= 5) return { text: { en: "session deleted", bn: "সেশন মুছে ফেলা" }, green: false };
  return { text: SESSION, green: true };
}

/** What Server 2 says below its cube. */
function noteS2(mode: Mode, step: number): Note | null {
  if (step === 3 || step === 4) {
    if (mode === "memory") return { text: { en: "no session here", bn: "এখানে সেশন নেই" }, green: false };
    if (mode === "redis") return { text: { en: "session found", bn: "সেশন পাওয়া গেছে" }, green: true };
    return { text: { en: "signature valid", bn: "সিগনেচার ঠিক" }, green: true };
  }
  if (step === 5) {
    if (mode === "memory") return { text: { en: "no session here", bn: "এখানে সেশন নেই" }, green: false };
    if (mode === "redis") return { text: { en: "no session found", bn: "সেশন পাওয়া যায়নি" }, green: false };
    return { text: { en: "check failed", bn: "যাচাই ব্যর্থ" }, green: false };
  }
  return null;
}

/** The result the user sees, above the laptop. */
function noteUser(mode: Mode, step: number): Note | null {
  const out = outcome(mode, step);
  if (out === "accepted") return { text: { en: "logged in", bn: "লগ-ইন আছে" }, green: true };
  if (out === "logged-out") return { text: { en: "logged out", bn: "লগ-আউট" }, green: false };
  if (out === "rejected") return { text: { en: "401 · rejected", bn: "401 · প্রত্যাখ্যাত" }, green: false };
  return null;
}

/** Two app servers, a Redis cube and a switch for where the login state lives. */
export function StatelessServiceStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("memory");
  const label = useBn("Two app servers and a session store: where the login state lives", "দুটো অ্যাপ সার্ভার আর একটা সেশন স্টোর: লগ-ইন স্টেট কোথায় থাকে");
  const group = useBn("Where the state lives", "স্টেট কোথায় থাকে");
  const memLabel = useBn("Local memory", "লোকাল মেমরি");
  const redisLabel = useBn("Redis session", "Redis সেশন");
  const jwtLabel = useBn("JWT token", "JWT টোকেন");
  const labels: Record<Mode, string> = { memory: memLabel, redis: redisLabel, jwt: jwtLabel };

  const redis = mode === "redis";
  const jwt = mode === "jwt";
  const removed = step >= 4;
  const out = outcome(mode, step);

  // Link states: what moves on each link at this step.
  const l1State = step === 0 ? "request" : step === 1 ? "response" : removed ? "skipped" : "idle";
  const l2State = step < 2 ? "idle" : (step === 3 || step === 4) && out === "accepted" ? "response" : "request";
  const r1State = !redis || removed ? "skipped" : step === 1 ? "request" : "idle";
  const r2State = !redis ? "skipped" : step === 3 || step === 4 ? "response" : step === 5 ? "request" : "idle";

  const carry = jwt ? TOKEN : COOKIE;
  const l1Pill: Text2 | null = step === 0 ? { en: "login", bn: "লগ-ইন" } : step === 1 ? carry : null;
  const l2Pill: Text2 | null = step >= 2 && step <= 4 ? carry : step === 5 ? (jwt ? { en: "bad JWT", bn: "ভুল JWT" } : { en: "old cookie", bn: "পুরনো কুকি" }) : null;
  const r1Pill: Text2 | null = redis && step === 1 ? { en: "write", bn: "লেখা" } : null;
  const r2Pill: Text2 | null = redis && step >= 3 ? { en: "read", bn: "পড়া" } : null;

  const l1Path = linkPath(L1[0], L1[1]);
  const l2Path = linkPath(L2[0], L2[1]);
  const r1Path = linkPath(R1[0], R1[1]);
  const r2Path = linkPath(R2[0], R2[1]);
  const l1Mid = curveMid(L1[0], L1[1]);
  const l2Mid = curveMid(L2[0], L2[1]);
  const r1Mid = curveMid(R1[0], R1[1]);
  const r2Mid = curveMid(R2[0], R2[1]);

  const nS1 = noteS1(mode, step);
  const nRed = noteRedis(mode, step);
  const nS2 = noteS2(mode, step);
  const nUser = noteUser(mode, step);
  const S1_LINES = [<SvgT key="a" en="Server 1" bn="সার্ভার 1" />, <SvgT key="b" en="(app)" bn="(অ্যাপ)" />];
  const S2_LINES = [<SvgT key="a" en="Server 2" bn="সার্ভার 2" />, <SvgT key="b" en="(app)" bn="(অ্যাপ)" />];
  const RED_LINES = [<SvgT key="a" en="Redis" bn="Redis" />, <SvgT key="b" en="sessions" bn="সেশন" />];

  const pick = (next: Mode) => {
    setMode(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAP.x} y={LAP.y + 28} w={104} active={step === 0 || step === 2} />
        <Tile x={S1.x} y={S1.y + S1.w * 0.75} w={S1.w * 1.55} active={step <= 1} />
        <Tile x={S2.x} y={S2.y + S2.w * 0.75} w={S2.w * 1.55} active={step >= 2} />
        <Tile x={RED.x} y={RED.y + RED.w * 0.75} w={RED.w * 1.55} active={redis && step >= 1 && step <= 4} />

        <Link id="sls-link-l1" from={L1[0]} to={L1[1]} state={l1State} />
        <Link id="sls-link-l2" from={L2[0]} to={L2[1]} state={l2State} />
        <Link id="sls-link-r1" from={R1[0]} to={R1[1]} state={r1State} />
        <Link id="sls-link-r2" from={R2[0]} to={R2[1]} state={r2State} />
        {!reduced && step === 0 ? <Traveller path={l1Path} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={l1Path} reverse colour="#4f9a58" /> : null}
        {!reduced && step === 1 && redis ? <Traveller path={r1Path} colour="#d0683a" /> : null}
        {!reduced && step >= 2 ? <Traveller path={l2Path} reverse={l2State === "response"} colour={l2State === "response" ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && redis && (step === 3 || step === 4) ? <Traveller path={r2Path} reverse colour="#4f9a58" /> : null}
        {!reduced && redis && step === 5 ? <Traveller path={r2Path} colour="#d0683a" /> : null}
        {l1Pill ? <Pill className="dts-hop" x={l1Mid[0]} y={l1Mid[1]} en={l1Pill.en} bn={l1Pill.bn} /> : null}
        {l2Pill ? <Pill className="dts-hop" x={l2Mid[0]} y={l2Mid[1]} en={l2Pill.en} bn={l2Pill.bn} /> : null}
        {r1Pill ? <Pill className="dts-hop" x={r1Mid[0]} y={r1Mid[1]} en={r1Pill.en} bn={r1Pill.bn} /> : null}
        {r2Pill ? <Pill className="dts-hop" x={r2Mid[0]} y={r2Mid[1]} en={r2Pill.en} bn={r2Pill.bn} /> : null}

        <IsoLaptop x={LAP.x} y={LAP.y} active={step === 0 || step === 2} />
        <Pill x={LAP.x} y={LAP.y + 88} en="you · browser" bn="আপনি · ব্রাউজার" tone="green" />
        {nUser ? <Pill className="dts-hop" x={LAP.x} y={LAP.y - 100} en={nUser.text.en} bn={nUser.text.bn} tone={nUser.green ? "green" : "paper"} /> : null}

        <IsoCube x={S1.x} y={S1.y} w={S1.w} tone="yellow" icon="server" active={step <= 1} dim={removed} lines={S1_LINES} />
        <IsoCube x={S2.x} y={S2.y} w={S2.w} tone="yellow" icon="server" active={step >= 2} lines={S2_LINES} />
        <IsoCube x={RED.x} y={RED.y} w={RED.w} tone="blue" icon="db" active={redis && step >= 1 && step <= 4} dim={!redis} lines={RED_LINES} />
        {nS1 ? <Pill className="dts-hop" x={S1.x} y={S1.y - S1.w * 1.155 - 18} en={nS1.text.en} bn={nS1.text.bn} tone={nS1.green ? "green" : "paper"} /> : null}
        {nRed ? <Pill className="dts-hop" x={RED.x} y={RED.y - RED.w * 1.155 - 18} en={nRed.text.en} bn={nRed.text.bn} tone={nRed.green ? "green" : "paper"} /> : null}
        {nS2 ? <Pill className="dts-hop" x={S2.x} y={S2.y + S2.w * 1.155 + 22} en={nS2.text.en} bn={nS2.text.bn} tone={nS2.green ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {MODES.map((m) => (
          <button key={m} type="button" className="btn btn-outline" aria-pressed={mode === m} aria-label={labels[m]} onClick={() => pick(m)}>
            {m === "memory" ? <T en="Local memory" bn="লোকাল মেমরি" /> : m === "redis" ? <T en="Redis session" bn="Redis সেশন" /> : <T en="JWT token" bn="JWT টোকেন" />}
          </button>
        ))}
      </div>
    </div>
  );
}
