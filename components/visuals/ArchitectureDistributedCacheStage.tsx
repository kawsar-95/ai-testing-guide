"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  activeServers,
  CODE,
  modeAt,
  redisDown,
  redisTraffic,
  ttlLeft,
  verifyOk,
  verifyTargets,
  type Mode,
} from "@/lib/visuals/architecture-distributed-cache";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 88, y: 250 };
const LB = { x: 275, y: 250 };
const SERVER_X = 470;
const SERVER_W = 46;
const SERVER_Y: Record<number, number> = { 1: 95, 2: 250, 3: 405 };
const REDIS = { x: 710, y: 250, w: 52 };
const PAD_X = 575;

type Say = { en: string; bn: string };

/** The small note under an app server at this step. */
function serverNote(server: number, step: number, mode: Mode): { say: Say; ok: boolean } | null {
  if (step === 0) return server === 1 ? { say: { en: "makes the OTP", bn: "OTP বানায়" }, ok: false } : null;
  if (step === 1) {
    if (server !== 1) return null;
    return mode === "shared" ? { say: { en: "sent to Redis", bn: "Redis-এ পাঠায়" }, ok: true } : { say: { en: "kept in own pad", bn: "নিজের প্যাডে রাখে" }, ok: false };
  }
  if (!verifyTargets(step).includes(server)) return null;
  if (step >= 5) return { say: { en: "clear error", bn: "পরিষ্কার এরর" }, ok: false };
  if (step >= 4) return { say: { en: "code fails", bn: "কোড ব্যর্থ" }, ok: false };
  return verifyOk(step, mode, server) ? { say: { en: "OTP found", bn: "OTP পাওয়া গেছে" }, ok: true } : { say: { en: "miss: no OTP", bn: "মিস: OTP নেই" }, ok: false };
}

/** A sticky pad: one server's own cache. */
function Pad({ y, value, expired }: { y: number; value: string | null; expired: boolean }) {
  return (
    <g transform={`rotate(-3 ${PAD_X} ${y})`}>
      <rect x={PAD_X - 40 + 2} y={y - 26 + 3} width={84} height={52} rx={4} fill="#1d1b18" opacity={0.18} />
      <rect x={PAD_X - 42} y={y - 26} width={84} height={52} rx={4} fill={value ? "#fff1c4" : "#f4ece0"} stroke="#46413b" strokeWidth={2} />
      <rect x={PAD_X - 42} y={y - 26} width={84} height={11} rx={4} fill="#f0c460" opacity={0.8} />
      <text x={PAD_X} y={y - 17} textAnchor="middle" fontSize={8} fontWeight={700} fill="#1d1b18">
        <SvgT en="own cache" bn="নিজস্ব ক্যাশ" />
      </text>
      <text x={PAD_X} y={y + 12} textAnchor="middle" fontSize={value ? 16 : 12} fontWeight={value ? 800 : 500} fill="#1d1b18">
        {value ? value : expired ? <SvgT en="deleted" bn="মুছে গেছে" /> : <SvgT en="empty" bn="খালি" />}
      </text>
    </g>
  );
}

/** The same OTP checked on three app servers: sticky pads (local cache) or one whiteboard (shared Redis). */
export function ArchitectureDistributedCacheStage({ step, reduced, onLive }: StageProps) {
  const [chosen, setChosen] = useState<Mode>("local");
  const mode = modeAt(step, chosen);
  const shared = mode === "shared";
  const down = redisDown(step);
  const active = activeServers(step);
  const traffic = redisTraffic(step, mode);
  const ttl = ttlLeft(step);
  const label = useBn("An OTP checked on three app servers, with local caches or one shared Redis", "তিনটা অ্যাপ সার্ভারে একটা OTP যাচাই, লোকাল ক্যাশ বা একটাই শেয়ার্ড Redis দিয়ে");
  const group = useBn("Cache mode", "ক্যাশের ধরন");
  const localLabel = useBn("Local cache", "লোকাল ক্যাশ");
  const sharedLabel = useBn("Shared Redis", "শেয়ার্ড Redis");
  const verifying = step >= 2;
  const redisTone = down ? "paper" : "green";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={80} active={step <= 1} />
        <Tile x={LB.x} y={LB.y + 28} w={70} />
        {[1, 2, 3].map((s) => (
          <Tile key={s} x={SERVER_X} y={SERVER_Y[s] + SERVER_W * 0.75} w={SERVER_W * 1.55} active={active.includes(s)} />
        ))}
        <Tile x={REDIS.x} y={REDIS.y + REDIS.w * 0.75} w={REDIS.w * 1.55} active={shared && traffic.length > 0} />

        <Link id="dc-link-user" from={[168, 248]} to={[203, 250]} state="request" />
        {[1, 2, 3].map((s) => {
          const on = active.includes(s);
          const a: [number, number] = [348, 250];
          const b: [number, number] = [416, SERVER_Y[s]];
          return (
            <g key={s}>
              <Link id={`dc-link-lb-${s}`} from={a} to={b} state={on ? "request" : "idle"} bend={0.08} />
              {!reduced && on ? <Traveller path={linkPath(a, b, 0.08)} colour="#d0683a" /> : null}
            </g>
          );
        })}
        {shared
          ? [1, 2, 3].map((s) => {
              const on = traffic.includes(s);
              const a: [number, number] = [522, SERVER_Y[s]];
              const b: [number, number] = [656, 250 + (SERVER_Y[s] - 250) * 0.25];
              const mid: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
              const reply = step >= 2;
              return (
                <g key={s}>
                  <Link id={`dc-link-redis-${s}`} from={a} to={b} state={down ? "skipped" : on ? (reply ? "response" : "request") : "idle"} bend={0.08} />
                  {!reduced && on ? <Traveller path={linkPath(a, b, 0.08)} reverse={reply} colour={reply ? "#4f9a58" : "#d0683a"} /> : null}
                  {on ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={step === 1 ? "SET … EX 120" : "GET otp"} bn={step === 1 ? "SET … EX 120" : "GET otp"} /> : null}
                </g>
              );
            })
          : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 85} en="student" bn="শিক্ষার্থী" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={150} en={verifying ? "verify OTP" : "ask for OTP"} bn={verifying ? "OTP যাচাই" : "OTP চাইছে"} />

        <Glyph name="hops" x={LB.x} y={LB.y - 30} size={26} />
        <Pill x={LB.x} y={LB.y} en="load balancer" bn="লোড ব্যালান্সার" />

        {[1, 2, 3].map((s) => {
          const y = SERVER_Y[s];
          const note = serverNote(s, step, mode);
          return (
            <g key={s}>
              <IsoCube x={SERVER_X} y={y} w={SERVER_W} tone="blue" icon="server" active={active.includes(s)} lines={[<SvgT key="a" en="App" bn="অ্যাপ" />, <SvgT key="b" en={`server ${s}`} bn={`সার্ভার ${s}`} />]} />
              {note ? <Pill className="dts-hop" x={SERVER_X} y={y + SERVER_W * 1.155 + 20} en={note.say.en} bn={note.say.bn} tone={note.ok ? "green" : "paper"} /> : null}
              {!shared ? <Pad y={y} value={s === 1 && step >= 1 && step < 4 ? CODE : null} expired={s === 1 && step >= 4} /> : null}
            </g>
          );
        })}
        {!shared && ttl !== null ? <Pill className="dts-hop" x={PAD_X} y={SERVER_Y[1] - 44} en={`TTL ${ttl} s`} bn={`TTL ${ttl} s`} /> : null}

        <IsoCube x={REDIS.x} y={REDIS.y} w={REDIS.w} tone="yellow" icon="db" dim={!shared || down} active={shared && traffic.length > 0} lines={[<SvgT key="a" en="Redis" bn="Redis" />, <SvgT key="b" en="shared" bn="শেয়ার্ড" />]} />
        {shared && !down && ttl !== null ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y - 78} en={`TTL ${ttl} s`} bn={`TTL ${ttl} s`} /> : null}
        {shared && !down && step >= 1 && step < 4 ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y + 82} en={`otp: ${CODE}`} bn={`otp: ${CODE}`} tone={redisTone} /> : null}
        {shared && !down && step === 4 ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y + 82} en="key deleted" bn="key মুছে গেছে" /> : null}
        {down ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y - 78} en="Redis is down" bn="Redis বন্ধ" /> : null}
        {down ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y + 82} en="pages load from DB" bn="পাতা আসে DB থেকে" tone="green" /> : null}
        {down ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y + 118} en="login: clear error" bn="লগইন: পরিষ্কার এরর" /> : null}
        {!shared && step === 0 ? <Pill className="dts-hop" x={REDIS.x} y={REDIS.y + 82} en="not used yet" bn="এখনো ব্যবহার নয়" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!shared} aria-label={localLabel} onClick={() => { setChosen("local"); onLive("local"); }}>
          <T en="Local cache" bn="লোকাল ক্যাশ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={shared} aria-label={sharedLabel} onClick={() => { setChosen("shared"); onLive("shared"); }}>
          <T en="Shared Redis" bn="শেয়ার্ড Redis" />
        </button>
      </div>
    </div>
  );
}
